"use client";

import React, { useState, useRef, useCallback } from 'react';
import { Camera, Image as ImageIcon, Download, X } from 'lucide-react'; // Tambah import ikon X
import { toPng } from 'html-to-image';

export default function OasisBooth() {
  const [images, setImages] = useState<string[]>([]);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false); // State baru biar tombol X ga ikut ke-download
  const videoRef = useRef<HTMLVideoElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Nyalain Kamera
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "user" } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
      if (images.length >= 3) setImages([]);
    } catch (err) {
      alert("Gagal akses kamera! Pastiin lu udah kasih izin di browser.");
      console.error(err);
    }
  };

  // Jepret Foto
  const takeSnapshot = () => {
    if (images.length >= 3) return;
    
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const imgDataUrl = canvas.toDataURL('image/jpeg');
        
        setImages(prev => {
          const newImages = [...prev, imgDataUrl];
          if (newImages.length === 3) stopCamera();
          return newImages;
        });
      }
    }
  };

  // Matiin Kamera
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      setIsCameraActive(false);
    }
  }, []);

  // Upload dari Galeri
  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    let newImages = [...images];
    for (let i = 0; i < files.length; i++) {
      if (newImages.length >= 3) break;
      const file = files[i];
      const reader = new FileReader();
      
      reader.onload = (event) => {
        if (event.target?.result) {
          setImages(prev => {
            if (prev.length >= 3) return prev;
            return [...prev, event.target!.result as string];
          });
        }
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  // Fungsi Baru: Hapus Foto Spesifik
  const removeImage = (indexToRemove: number) => {
    setImages(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  // Download Strip Pake html-to-image
  const downloadStrip = async () => {
    if (images.length === 0) {
      alert("Ambil minimal 1 foto dulu, bos!");
      return;
    }
    
    setIsDownloading(true); // Sembunyiin tombol X sebelum dijepret

    // Kasih jeda 150ms biar React sempet ngilangin tombol X dari UI
    setTimeout(async () => {
      if (stripRef.current) {
        try {
          const dataUrl = await toPng(stripRef.current, {
            quality: 1.0,
            pixelRatio: 3,
            style: {
              backgroundColor: '#ffffff'
            }
          });
          
          const link = document.createElement('a');
          link.download = 'Oasis-Photobooth-Strip.png';
          link.href = dataUrl;
          link.click();
        } catch (error) {
          console.error("Error downloading strip:", error);
          alert("Gagal download, coba lagi.");
        } finally {
          setIsDownloading(false); // Munculin lagi tombol X-nya kalau udah beres
        }
      }
    }, 150);
  }

  return (
    <div className="min-h-screen bg-[#121212] text-white font-sans flex flex-col items-center pb-20"
         style={{ backgroundImage: 'radial-gradient(#333 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
      
      <header className="w-full p-6 text-center border-b border-[#333]">
        <h2 className="text-2xl font-bold tracking-[0.3em]">OASIS - BOOTH</h2>
      </header>

      <div className="text-center my-10 px-4">
        <h1 className="font-mono text-4xl md:text-5xl uppercase mb-4 text-shadow-sm font-bold">
          Live Forever.<br/>Take a Picture.
        </h1>
        <p className="text-gray-300 text-sm md:text-base">
          Tonight, you're a rock n roll star. Snap it before it's gone.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-4 mb-8 px-4">
        <button 
          onClick={startCamera}
          className="flex items-center gap-2 border-2 border-white px-6 py-3 font-bold uppercase hover:bg-white hover:text-black transition-all"
        >
          <Camera size={20} /> USE LIVE CAMERA
        </button>
        
        <label className="flex items-center gap-2 border-2 border-white px-6 py-3 font-bold uppercase hover:bg-white hover:text-black transition-all cursor-pointer">
          <ImageIcon size={20} /> UPLOAD FROM GALLERY
          <input 
            type="file" 
            accept="image/*" 
            multiple 
            onChange={handleUpload} 
            className="hidden" 
          />
        </label>
      </div>

      {isCameraActive && (
        <div className="flex flex-col items-center mb-10">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            muted 
            className="w-[300px] border-4 border-[#5c162e] rounded-md mb-4 object-cover"
          />
          <button 
            onClick={takeSnapshot}
            className="bg-[#5c162e] text-white px-6 py-3 font-bold uppercase hover:bg-[#7a1d3d] transition-all"
          >
            📸 SNAP PHOTO ({images.length}/3)
          </button>
        </div>
      )}

      {/* The Photo Strip */}
      <div 
        ref={stripRef}
        className="bg-white w-[300px] p-5 shadow-[0_15px_35px_rgba(0,0,0,0.8)] mb-10"
      >
        {[0, 1, 2].map((index) => (
          <div key={index} className="relative w-full h-[200px] bg-gray-200 mb-4 flex justify-center items-center text-gray-400 overflow-hidden">
            {images[index] ? (
              <>
                <img 
                  src={images[index]} 
                  alt={`Snapshot ${index + 1}`} 
                  className="w-full h-full object-cover grayscale contrast-125 brightness-90"
                />
                
                {/* Tombol Hapus Muncul di Sini */}
                {!isDownloading && (
                  <button
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 bg-black/60 text-white p-1.5 rounded hover:bg-[#5c162e] transition-colors"
                    title="Hapus foto ini"
                  >
                    <X size={18} />
                  </button>
                )}
              </>
            ) : (
              <span className="text-sm font-mono">FRAME {index + 1}</span>
            )}
          </div>
        ))}
        
        <div className="text-center text-[#5c162e] border-t-2 border-[#5c162e] pt-4 mt-2">
          <h2 className="text-3xl font-bold tracking-widest border-2 border-[#5c162e] inline-block px-3 py-1 m-0">
            oasis
          </h2>
          {/* Teks footer yang udah dibikin simetris tadi */}
          <p className="text-[10px] font-bold mt-2 tracking-[0.2em] uppercase">
            PHOTOBOOTH BY | @RIDHANNFDL
          </p>
        </div>
      </div>

      <button 
        onClick={downloadStrip}
        className="flex items-center gap-2 bg-[#5c162e] text-white px-8 py-4 text-lg font-bold uppercase hover:bg-[#7a1d3d] transition-all shadow-lg"
      >
        <Download size={24} /> DOWNLOAD YOUR STRIP
      </button>

    </div>
  );
}