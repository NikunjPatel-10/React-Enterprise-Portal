import React from "react";
import "./Loader.css";

type LoaderProps = {
  size?: number;   // in px
  color?: string;  // CSS color
};

const Loader: React.FC<LoaderProps> = ({ size = 20, color = "#7859ED" }) => {
  console.log(color);
  return (
    <div
      className="custom-spinner"
      style={{
        width: size,
        height: size,
        borderTopColor: color,
      }}
    />
  );
};

export default Loader;
