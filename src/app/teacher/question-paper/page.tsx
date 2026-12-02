import Nav from "@/components/Nav";
import AppTabs from "@/components/AppTabs";
import Footer from "@/components/Footer";
import QuestionPaperApp from "@/components/teacher/QuestionPaperApp";
export const metadata = { title: "Question Paper Generator — ScholarAI" };
export default function Page() { return <main className="min-h-screen bg-ink text-cream"><Nav/><AppTabs/><QuestionPaperApp/><Footer/></main>; }
