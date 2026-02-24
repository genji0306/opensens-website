import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, ExternalLink, Info, X, Save, Settings } from 'lucide-react';
import { SEED_PROJECTS, Project, cn } from '../lib/utils';

export default function Demo() {
  const [projects, setProjects] = useState<Project[]>(SEED_PROJECTS);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New project form state
  const [newProject, setNewProject] = useState<Partial<Project>>({
    title: '',
    description: '',
    tags: [],
    demoUrl: '',
    thumbnail: 'https://picsum.photos/seed/new/800/600',
    isPublic: true,
  });

  const handleAddProject = () => {
    if (newProject.title && newProject.description) {
      const project: Project = {
        id: Math.random().toString(36).substr(2, 9),
        title: newProject.title!,
        description: newProject.description!,
        tags: newProject.tags || [],
        demoUrl: newProject.demoUrl || '#',
        thumbnail: newProject.thumbnail || 'https://picsum.photos/seed/new/800/600',
        isPublic: newProject.isPublic ?? true,
      };
      setProjects([project, ...projects]);
      setIsAddModalOpen(false);
      setNewProject({ title: '', description: '', tags: [], demoUrl: '', isPublic: true });
    }
  };

  return (
    <div className="pt-32 pb-24 min-h-screen bg-brand-bg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold mb-4">Project Demos</h1>
            <p className="text-brand-text/60 max-w-2xl">
              Reference implementations and interactive demonstrations of the OpenSens platform in action across various domains.
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-brand-border shadow-sm">
              <Settings size={14} className={cn("transition-transform duration-500", isAdminMode ? "rotate-90 text-brand-accent" : "text-brand-text/40")} />
              <span className="text-xs font-bold uppercase tracking-wider opacity-60">Admin Mode</span>
              <button
                onClick={() => setIsAdminMode(!isAdminMode)}
                className={cn(
                  "w-10 h-5 rounded-full relative transition-colors duration-300",
                  isAdminMode ? "bg-brand-accent" : "bg-brand-border"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-3 h-3 bg-white rounded-full transition-all duration-300",
                  isAdminMode ? "left-6" : "left-1"
                )} />
              </button>
            </div>
            
            {isAdminMode && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={() => setIsAddModalOpen(true)}
                className="bg-brand-accent text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg shadow-brand-accent/20 hover:scale-105 transition-all"
              >
                <Plus size={18} />
                Add Demo Project
              </motion.button>
            )}
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="group glass-panel rounded-3xl overflow-hidden border-brand-border hover:border-brand-accent/30 hover:shadow-2xl hover:shadow-brand-accent/5 transition-all duration-500"
            >
              <div className="aspect-[16/10] overflow-hidden relative">
                <img
                  src={project.thumbnail}
                  alt={project.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                {!project.isPublic && (
                  <div className="absolute top-4 right-4 px-2 py-1 rounded bg-black/50 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-widest">
                    Private
                  </div>
                )}
              </div>
              <div className="p-6">
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.tags.map(tag => (
                    <span key={tag} className="px-2 py-0.5 rounded-md bg-brand-bg border border-brand-border text-[10px] font-bold text-brand-text/60 uppercase tracking-wider">
                      {tag}
                    </span>
                  ))}
                </div>
                <h3 className="text-xl font-bold mb-2">{project.title}</h3>
                <p className="text-sm text-brand-text/60 mb-6 line-clamp-2">
                  {project.description}
                </p>
                <div className="flex items-center gap-3">
                  <a
                    href={project.demoUrl}
                    className="flex-1 bg-brand-text text-white py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-brand-text/90 transition-all"
                  >
                    Open Demo
                    <ExternalLink size={14} />
                  </a>
                  <button
                    onClick={() => {
                      setSelectedProject(project);
                      setIsModalOpen(true);
                    }}
                    className="p-2.5 rounded-xl border border-brand-border text-brand-text/60 hover:text-brand-accent hover:border-brand-accent transition-all"
                  >
                    <Info size={18} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Project Details Modal */}
      <AnimatePresence>
        {isModalOpen && selectedProject && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl bg-white rounded-[2rem] overflow-hidden shadow-2xl"
            >
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute top-6 right-6 p-2 rounded-full bg-brand-bg border border-brand-border text-brand-text/60 hover:text-brand-text transition-all z-10"
              >
                <X size={20} />
              </button>
              
              <div className="aspect-video overflow-hidden">
                <img src={selectedProject.thumbnail} alt={selectedProject.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </div>
              
              <div className="p-8">
                <div className="flex flex-wrap gap-2 mb-4">
                  {selectedProject.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 rounded-lg bg-brand-bg border border-brand-border text-xs font-bold text-brand-text/60 uppercase tracking-wider">
                      {tag}
                    </span>
                  ))}
                </div>
                <h2 className="text-3xl font-bold mb-4">{selectedProject.title}</h2>
                <p className="text-brand-text/60 leading-relaxed mb-8">
                  {selectedProject.description} This reference implementation showcases the full capabilities of the OpenSens platform, integrating modular hardware with real-time AI analytics.
                </p>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-brand-bg border border-brand-border">
                    <span className="block text-[10px] font-bold uppercase tracking-widest opacity-40 mb-1">Hardware</span>
                    <span className="text-sm font-semibold">OpenSens Modular Kit v2.1</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-brand-bg border border-brand-border">
                    <span className="block text-[10px] font-bold uppercase tracking-widest opacity-40 mb-1">Analytics</span>
                    <span className="text-sm font-semibold">Real-time FFT & AI Inference</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Add Project Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAddModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-[2rem] p-8 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-bold">Add New Demo Project</h2>
                <button onClick={() => setIsAddModalOpen(false)} className="p-2 rounded-full hover:bg-brand-bg transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider opacity-60">Project Name</label>
                  <input
                    type="text"
                    className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors"
                    placeholder="e.g. OpenSens Velo C2X"
                    value={newProject.title}
                    onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-wider opacity-60">Description</label>
                  <textarea
                    className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors min-h-[100px]"
                    placeholder="Brief overview of the implementation..."
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider opacity-60">Demo URL</label>
                    <input
                      type="text"
                      className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors"
                      placeholder="https://..."
                      value={newProject.demoUrl}
                      onChange={(e) => setNewProject({ ...newProject, demoUrl: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider opacity-60">Visibility</label>
                    <select
                      className="w-full bg-brand-bg border border-brand-border rounded-xl px-4 py-3 focus:outline-none focus:border-brand-accent transition-colors appearance-none"
                      value={newProject.isPublic ? 'public' : 'private'}
                      onChange={(e) => setNewProject({ ...newProject, isPublic: e.target.value === 'public' })}
                    >
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex gap-4 pt-4">
                  <button
                    onClick={() => setIsAddModalOpen(false)}
                    className="flex-1 px-6 py-3 rounded-xl border border-brand-border font-bold text-brand-text/60 hover:bg-brand-bg transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAddProject}
                    className="flex-1 px-6 py-3 rounded-xl bg-brand-accent text-white font-bold hover:bg-brand-accent/90 transition-all flex items-center justify-center gap-2"
                  >
                    <Save size={18} />
                    Save Project
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
