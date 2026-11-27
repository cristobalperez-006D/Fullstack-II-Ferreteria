function VideoPresentacion({ videoId, titulo }) {
  return (
    <div className="video-wrap">
      <iframe
        src={`https://www.youtube.com/embed/${videoId}`}
        title={titulo}
        loading="lazy"
        allow="accelerometer; encrypted-media; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

export default VideoPresentacion;
