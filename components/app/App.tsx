"use client";

// The Twist My Story app. It only runs in the browser (it reads drafts and settings from localStorage).
import dynamic from "next/dynamic";

const TwistApp = dynamic(() => import("./logic"), { ssr: false });

export default function App() {
  return <TwistApp viewAs="Emie" subscribed={false} emptyLibrary={false} previewArrival={false} />;
}
