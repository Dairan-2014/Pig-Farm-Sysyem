import { useState, useRef } from 'react';

interface ImageUploadProps {
  onImageSelected: (file: File) => void;
}

export default function ImageUpload({ onImageSelected }: ImageUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    setPreview(URL.createObjectURL(file));
    onImageSelected(file);
  };

  return (
    <div 
      onDragEnter={handleDrag} 
      onDragLeave={handleDrag} 
      onDragOver={handleDrag} 
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      style={{
        border: `2px dashed ${dragActive ? 'var(--primary)' : 'var(--border-color)'}`,
        borderRadius: '8px',
        padding: '20px',
        textAlign: 'center',
        cursor: 'pointer',
        backgroundColor: dragActive ? 'rgba(59, 130, 246, 0.05)' : 'transparent',
        transition: 'all 0.2s'
      }}
    >
      <input 
        ref={inputRef} 
        type="file" 
        accept="image/*" 
        onChange={handleChange} 
        style={{ display: 'none' }} 
      />
      
      {preview ? (
        <img src={preview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '4px' }} />
      ) : (
        <div>
          <p style={{ fontSize: '1.5rem', marginBottom: '10px' }}>📸</p>
          <p style={{ fontWeight: 'bold' }}>Drag & Drop Image Here</p>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>or click to browse</p>
        </div>
      )}
    </div>
  );
}