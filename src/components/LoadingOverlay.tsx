// import React from "react";
import "../styles/LoadingOverlay.css";

interface LoadingOverlayProps {
  visible: boolean;
  text?: string;
}

export const LoadingOverlay = ({
  visible,
  text = "Cargando...",
}: LoadingOverlayProps) => {
  if (!visible) return null;
  return (
    <div className="loading-overlay">
      <div className="loading-box">
        <div className="spinner" />
        <p className="loading-text">{text}</p>
      </div>
    </div>
  );
};
