
import { useEffect, useRef, useState } from "react";
import {
  ImagePlus,
  UploadCloud,
  X,
  Image as ImageIcon
} from "lucide-react";
import api, { imageUrl } from "../api";

export default function Uploads() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const inputRef = useRef(null);

  async function load() {
    try {
      const { data } = await api.get("/uploads");

      const uploads = Array.isArray(data.uploads)
        ? data.uploads
        : [];

      setItems(uploads);
    } catch (error) {
      console.error("Gallery loading error:", error);
      setMessage(
        error.response?.data?.message || "Could not load images."
      );
      setMessageType("error");
    }
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }

    const url = URL.createObjectURL(file);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function selectFile(selectedFile) {
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("image/")) {
      setMessage("Please choose a valid image.");
      setMessageType("error");
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setMessage("Image must be smaller than 5 MB.");
      setMessageType("error");
      return;
    }

    setMessage("");
    setFile(selectedFile);
  }

  async function upload(e) {
    e.preventDefault();

    if (!file) {
      setMessage("Please choose an image first.");
      setMessageType("error");
      return;
    }

    setBusy(true);
    setMessage("");

    const body = new FormData();
    body.append("image", file);

    try {
      await api.post("/uploads", body);

      setMessage("Image uploaded successfully!");
      setMessageType("success");

      setFile(null);

      if (inputRef.current) {
        inputRef.current.value = "";
      }

      await load();
    } catch (error) {
      console.error("Image upload error:", error);

      setMessage(
        error.response?.data?.message || "Image upload failed."
      );
      setMessageType("error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <p className="eyebrow">MEDIA LIBRARY</p>
          <h1>Image Uploads</h1>
          <p className="muted">
            Upload, preview and manage your project images.
          </p>
        </div>
      </div>

      <section className="panel upload-panel">
        <div className="panel-heading">
          <div>
            <h2>Upload an image</h2>
            <p className="muted">
              JPG, PNG, WEBP or GIF · Maximum 5 MB
            </p>
          </div>
          <ImagePlus size={22} className="heading-icon" />
        </div>

        <form onSubmit={upload}>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            hidden
            onChange={(e) => selectFile(e.target.files?.[0])}
          />

          {!preview ? (
            <button
              type="button"
              className="dropzone"
              onClick={() => inputRef.current?.click()}
            >
              <UploadCloud size={34} />
              <b>Click to choose an image</b>
              <span>Choose a file from your device</span>
            </button>
          ) : (
            <div className="preview-wrap">
              <img src={preview} alt="Selected image preview" />

              <button
                type="button"
                className="remove-preview"
                onClick={() => {
                  setFile(null);
                  if (inputRef.current) {
                    inputRef.current.value = "";
                  }
                }}
              >
                <X size={16} />
              </button>

              <span>{file?.name}</span>
            </div>
          )}

          {message && (
            <p className={messageType === "success" ? "success-msg" : "error-msg"}>
              {message}
            </p>
          )}

          <button
            type="submit"
            className="primary-btn upload-submit"
            disabled={!file || busy}
          >
            {busy ? "Uploading..." : (
              <>
                <UploadCloud size={18} />
                Upload image
              </>
            )}
          </button>
        </form>
      </section>

      <section className="panel gallery-panel">
        <div className="panel-heading">
          <div>
            <h2>Your image gallery</h2>
            <p className="muted">
              {items.length} uploaded image{items.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {items.length > 0 ? (
          <div className="image-grid">
            {items.map((item) => (
              <div className="image-card" key={item._id}>
                <img
                  src={imageUrl(item.path)}
                  alt={item.originalName || "Uploaded image"}
                  onError={(e) => {
                    console.error("Image could not be displayed:", item.path);
                    e.currentTarget.alt = "Image could not be loaded";
                  }}
                />

                <div>
                  <b title={item.originalName}>
                    {item.originalName || "Uploaded image"}
                  </b>
                  <small>
                    {((item.size || 0) / 1024).toFixed(0)} KB ·{" "}
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString()
                      : ""}
                  </small>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">
              <ImageIcon size={25} />
            </div>
            <h3>Your gallery is empty</h3>
            <p>Images you upload will appear here.</p>
          </div>
        )}
      </section>
    </div>
  );
}
