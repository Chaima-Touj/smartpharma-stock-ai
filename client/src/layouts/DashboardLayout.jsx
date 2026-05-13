import Sidebar from '../components/layout/Sidebar';
import Header from '../components/layout/Header';
import { motion } from 'framer-motion';
import { pageTransition } from '../animations/variants';

export default function DashboardLayout({ children, title, subtitle }) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={title} subtitle={subtitle} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <motion.div
            variants={pageTransition}
            initial="hidden"
            animate="visible"
            exit="exit"
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
