import Nav from "@/components/Nav";
import AppTabs from "@/components/AppTabs";
import Footer from "@/components/Footer";
import CopyCheckerApp from "@/components/teacher/CopyCheckerApp";
export const metadata = { title: "AI Copy Checker — ScholarAI" };
export default function Page() { return <main className="min-h-screen bg-ink text-cream"><Nav/><AppTabs/><CopyCheckerApp/><Footer/></main>; }
