import Image from "next/image";
import { MainHome } from "./components/home/MainHome";

export default function Home() {
  return (
    <div className=" bg-stone-950 min-h-screen">
      <MainHome />
    </div>
  );
}
