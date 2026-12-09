function PostList({
  posts,
  onSelect,
  selectedId,
  favourites,
  onToggleFavourite,
  columns
}) {
  return (
    <div
      className="post-grid"
      style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}
    >
      {posts.map((post) => (
        <div
          className={selectedId === post.id ? "post-card selected" : "post-card"}
          key={post.id}
        >
          <h3>{post.title}</h3>

          <button onClick={() => onSelect(post.id)}>
            View Post
          </button>

          <button onClick={() => onToggleFavourite(post.id)}>
            {favourites.includes(post.id)
              ? "★ Favourite"
              : "☆ Add Favourite"}
          </button>
        </div>
      ))}
    </div>
  );
}

export default PostList;