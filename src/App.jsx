import { useState, useEffect } from "react";

import useFetch from "./hooks/useFetch";
import useLocalStorage from "./hooks/useLocalStorage";
import useWindowWidth from "./hooks/useWindowWidth";

import PostList from "./components/PostList";
import PostDetails from "./components/PostDetails";

import "./App.css";

function App() {
  const url = "https://jsonplaceholder.typicode.com/posts?_limit=10";

  const {
    data: posts,
    loading,
    error,
    refetch
  } = useFetch(url);

  const [selectedId, setSelectedId] = useLocalStorage(
    "lastSelectedPostId",
    null
  );

  const [favourites, setFavourites] = useLocalStorage(
    "favouritePosts",
    []
  );

  const [selectedPost, setSelectedPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const width = useWindowWidth();
  const columns = width < 600 ? 1 : 2;

  useEffect(() => {
    if (!selectedId) {
      setSelectedPost(null);
      setComments([]);
      setDetailsError("");
      setDetailsLoading(false);
      return;
    }

    const controller = new AbortController();

    async function fetchDetails() {
      try {
        setDetailsLoading(true);
        setDetailsError("");

        const [postResponse, commentsResponse] = await Promise.all([
          fetch(
            `https://jsonplaceholder.typicode.com/posts/${selectedId}`,
            { signal: controller.signal }
          ),
          fetch(
            `https://jsonplaceholder.typicode.com/posts/${selectedId}/comments`,
            { signal: controller.signal }
          )
        ]);

        if (!postResponse.ok || !commentsResponse.ok) {
          throw new Error("Unable to load post details");
        }

        const [postData, commentsData] = await Promise.all([
          postResponse.json(),
          commentsResponse.json()
        ]);

        setSelectedPost(postData);
        setComments(commentsData);
      } catch (err) {
        if (err.name !== "AbortError") {
          setDetailsError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setDetailsLoading(false);
        }
      }
    }

    fetchDetails();

    return () => {
      controller.abort();
    };
  }, [selectedId]);

  const handleSelect = (id) => {
    setSelectedId(id);
  };

  const handleClose = () => {
    setSelectedId(null);
  };

  const toggleFavourite = (id) => {
    setFavourites((previous) => {
      if (previous.includes(id)) {
        return previous.filter((item) => item !== id);
      }

      return [...previous, id];
    });
  };

  if (loading) {
    return <h2>Loading posts...</h2>;
  }

  if (error) {
    return (
      <div className="container">
        <p className="error">{error}</p>
        <button onClick={refetch}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="container">
      <h1>Post Explorer</h1>

      <p>Window width: {width}px</p>
      <p>Layout: {columns} column(s)</p>

      <button onClick={refetch}>Refresh Posts</button>

      <h2>All Posts</h2>

      <PostList
        posts={posts || []}
        onSelect={handleSelect}
        selectedId={selectedId}
        favourites={favourites}
        onToggleFavourite={toggleFavourite}
        columns={columns}
      />

      <h2>Favourite Posts</h2>

      {favourites.length === 0 ? (
        <p>No favourites yet.</p>
      ) : (
        <ul>
          {favourites.map((id) => {
            const post = posts.find((item) => item.id === id);

            return post ? (
              <li key={id}>
                <button onClick={() => handleSelect(id)}>
                  {post.title}
                </button>

                <button onClick={() => toggleFavourite(id)}>
                  Remove
                </button>
              </li>
            ) : null;
          })}
        </ul>
      )}

      <h2>Selected Post</h2>

      <PostDetails
        post={selectedPost}
        comments={comments}
        loading={detailsLoading}
        error={detailsError}
        onClose={handleClose}
      />
    </div>
  );
}

export default App;
