import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import "@/App.css";

import { AuthProvider } from "@/context/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";

import PublicLayout from "@/components/layout/PublicLayout";
import AdminLayout from "@/components/layout/AdminLayout";

import Home from "@/pages/public/Home";
import BlogList from "@/pages/public/BlogList";
import GossipList from "@/pages/public/GossipList";
import PostSingle from "@/pages/public/PostSingle";
import Gallery from "@/pages/public/Gallery";
import AlbumView from "@/pages/public/AlbumView";
import Portfolio from "@/pages/public/Portfolio";
import About from "@/pages/public/About";
import Contact from "@/pages/public/Contact";

import AdminLogin from "@/pages/admin/AdminLogin";
import Dashboard from "@/pages/admin/Dashboard";
import PostsList from "@/pages/admin/PostsList";
import PostEditor from "@/pages/admin/PostEditor";
import GalleryManage from "@/pages/admin/GalleryManage";
import CommentsManage from "@/pages/admin/CommentsManage";
import PortfolioEdit from "@/pages/admin/PortfolioEdit";
import Settings from "@/pages/admin/Settings";
import MessagesInbox from "@/pages/admin/MessagesInbox";

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" richColors closeButton />
        <Routes>
          {/* Public */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/blog" element={<BlogList />} />
            <Route path="/blog/:slug" element={<PostSingle kind="blog" />} />
            <Route path="/gossip" element={<GossipList />} />
            <Route path="/gossip/:slug" element={<PostSingle kind="gossip" />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/gallery/:albumId" element={<AlbumView />} />
            <Route path="/portfolio" element={<Portfolio />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
          </Route>

          {/* Admin login (outside layout) */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Admin protected */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="blog" element={<PostsList kind="blog" />} />
            <Route path="blog/new" element={<PostEditor kind="blog" />} />
            <Route path="blog/:id/edit" element={<PostEditor kind="blog" />} />
            <Route path="gossip" element={<PostsList kind="gossip" />} />
            <Route path="gossip/new" element={<PostEditor kind="gossip" />} />
            <Route path="gossip/:id/edit" element={<PostEditor kind="gossip" />} />
            <Route path="gallery" element={<GalleryManage />} />
            <Route path="comments" element={<CommentsManage />} />
            <Route path="portfolio" element={<PortfolioEdit />} />
            <Route path="messages" element={<MessagesInbox />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
