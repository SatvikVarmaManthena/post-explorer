function PostDetails({ post, comments, loading, error, onClose }) {
  if (loading) {
    return <p>Loading post details and comments...</p>;
  }

  if (error) {
    return <p className="error">{error}</p>;
  }

  if (!post) {
    return <p>Select a post to view its details.</p>;
  }

  return (
    <div className="details">
      <button onClick={onClose}>Close</button>

      <h2>{post.title}</h2>

      <p>{post.body}</p>

      <h3>Comments</h3>

      {comments.map((comment) => (
        <div className="comment" key={comment.id}>
          <h4>{comment.name}</h4>
          <p>{comment.body}</p>
          <small>{comment.email}</small>
        </div>
      ))}
    </div>
  );
}

export default PostDetails;