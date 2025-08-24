'use client'
import Image from "next/image";
import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://gpt-chat-managmet.vercel.app/promptnav.js"; // loads from public folder
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);
  return (<div>Welcome to your Next.js app!</div>

  );
}
