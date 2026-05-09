export default function PostCard({ post }) {
  return (
    <a
      className="post-card"
      href={post.url}
      target="_blank"
      rel="noreferrer"
    >
      <div className="post-meta">
        <span>{post.platform}</span>
        <span>{post.source}</span>
        <span>{post.language}</span>
        <span>{formatDate(post.publishedAt)}</span>
      </div>

      <p>{post.text}</p>

      <div className="chips">
        {post.hashtags?.slice(0, 5).map((tag) => (
          <span key={tag} className="chip hashtag">
            {tag}
          </span>
        ))}

        {post.entities?.slice(0, 5).map((entity) => (
          <span key={entity} className="chip entity">
            {entity}
          </span>
        ))}
      </div>
    </a>
  );
}

function formatDate(value) {
  try {
    return new Date(value).toLocaleString("ar-EG", {
      dateStyle: "short",
      timeStyle: "short"
    });
  } catch {
    return "";
  }
}
