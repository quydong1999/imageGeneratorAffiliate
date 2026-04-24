'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Plus, CheckCircle2, Clock, UploadCloud, ImageIcon, Loader2, ArrowLeft, Image as ImageIconLucide, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Checkbox } from '@/components/ui/checkbox'

type ProjectStatus = 'Processing' | 'Completed'

interface Project {
  id: string
  name: string
  originalImage: string | null
  status: ProjectStatus
  progress: number
  date: string
  poses: string[]
}

const PREDEFINED_POSES = [
  { id: 'pose_1', label: 'Sitting on Sofa' },
  { id: 'pose_2', label: 'Walking' },
  { id: 'pose_3', label: 'Adjusting Collar' },
  { id: 'pose_4', label: 'Hands in Pockets' },
  { id: 'pose_5', label: 'Looking back' },
  { id: 'pose_6', label: 'Leaning against Wall' },
  { id: 'pose_7', label: 'Crossed Arms' },
  { id: 'pose_8', label: 'Sitting on Barstool' },
  { id: 'pose_9', label: 'Jumping' },
  { id: 'pose_10', label: 'Adjusting Glasses' },
]

export default function App() {
  const [view, setView] = useState<'dashboard' | 'wizard' | 'project_details'>('dashboard')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [toast, setToast] = useState<{ message: string, visible: boolean }>({ message: '', visible: false })
  
  const [projects, setProjects] = useState<Project[]>([
    {
      id: '1',
      name: 'Summer Collection Polo',
      originalImage: 'https://picsum.photos/seed/polo/400/500',
      status: 'Completed',
      progress: 100,
      date: '2026-04-20',
      poses: ['pose_1', 'pose_2', 'pose_5', 'pose_8'],
    },
    {
      id: '2',
      name: 'Autumn Trench Coat',
      originalImage: 'https://picsum.photos/seed/trench/400/500',
      status: 'Processing',
      progress: 45,
      date: '2026-04-24',
      poses: ['pose_3', 'pose_4'],
    }
  ])

  // Fake background progress logic
  useEffect(() => {
    const processingProjects = projects.filter(p => p.status === 'Processing')
    if (processingProjects.length === 0) return

    const interval = setInterval(() => {
      setProjects(prev => prev.map(p => {
        if (p.status !== 'Processing') return p
        const newProgress = Math.min(100, p.progress + Math.floor(Math.random() * 15))
        if (newProgress >= 100) {
          return { ...p, progress: 100, status: 'Completed' }
        }
        return { ...p, progress: newProgress }
      }))
    }, 2000)
    
    return () => clearInterval(interval)
  }, [projects])

  const showToast = (message: string) => {
    setToast({ message, visible: true })
    setTimeout(() => {
      setToast(t => ({ ...t, visible: false }))
    }, 4000)
  }

  const handleStartProject = (newProject: { name: string, image: string, poses: string[] }) => {
    const proj: Project = {
      id: Date.now().toString(),
      name: newProject.name || 'Untitled Project',
      originalImage: newProject.image,
      status: 'Processing',
      progress: 0,
      date: new Date().toISOString().split('T')[0],
      poses: newProject.poses,
    }
    setProjects(prev => [proj, ...prev])
    setView('dashboard')
    showToast('Task started in background')
  }

  const handleDeleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setProjects(prev => prev.filter(p => p.id !== id))
    showToast('Project deleted')
  }

  const handleViewProject = (project: Project) => {
    if (project.status === 'Completed') {
      setSelectedProject(project)
      setView('project_details')
    }
  }

  return (
    <div className="w-full relative">
      <AnimatePresence>
        {toast.visible && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-6 left-1/2 z-50 flex items-center gap-2 rounded-full bg-black px-4 py-3 text-sm text-white shadow-lg"
          >
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {view === 'dashboard' ? (
          <motion.div
            key="dashboard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <Dashboard 
              projects={projects} 
              onCreateNew={() => setView('wizard')} 
              onDelete={handleDeleteProject}
              onView={handleViewProject}
            />
          </motion.div>
        ) : view === 'project_details' && selectedProject ? (
          <motion.div
            key="project_details"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <ProjectDetails 
              project={selectedProject} 
              onBack={() => setView('dashboard')} 
            />
          </motion.div>
        ) : (
          <motion.div
            key="wizard"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <Wizard 
              onCancel={() => setView('dashboard')} 
              onComplete={handleStartProject}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Dashboard({ projects, onCreateNew, onDelete, onView }: { projects: Project[], onCreateNew: () => void, onDelete: (id: string, e: React.MouseEvent) => void, onView: (proj: Project) => void }) {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-sm font-semibold text-slate-500 uppercase tracking-widest">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage and generate multi-pose product shoots.</p>
        </div>
        <Button onClick={onCreateNew} size="sm" className="whitespace-nowrap px-4 font-medium flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Create New Project
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map((proj) => (
          <Card 
            key={proj.id} 
            onClick={() => onView(proj)}
            className={`group overflow-hidden border border-slate-200 bg-white transition-all shadow-sm relative ${proj.status === 'Completed' ? 'cursor-pointer hover:border-slate-300 hover:shadow-md' : ''}`}
          >
            <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden border-b border-slate-200">
              {proj.originalImage ? (
                <img 
                  src={proj.originalImage} 
                  alt={proj.name} 
                  className="w-full h-full object-cover" 
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <ImageIconLucide className="w-8 h-8 text-slate-300" />
                </div>
              )}
              <div className="absolute top-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <Button 
                  variant="destructive" 
                  size="icon" 
                  className="w-8 h-8 rounded-full shadow-sm"
                  onClick={(e) => onDelete(proj.id, e)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="absolute top-3 right-3 z-10">
                {proj.status === 'Completed' ? (
                  <Badge variant="success" className="shadow-sm pl-1.5"><CheckCircle2 className="w-3 h-3 mr-1" />Completed</Badge>
                ) : (
                  <Badge variant="secondary" className="shadow-sm bg-white/90 backdrop-blur-md pl-1.5"><Clock className="w-3 h-3 mr-1 text-blue-500" />Processing</Badge>
                )}
              </div>
            </div>
            
            <div className="p-5">
              <h3 className="font-medium text-slate-900 truncate">{proj.name}</h3>
              <p className="text-xs text-slate-400 mt-1">{proj.date}</p>
              
              <AnimatePresence>
                {proj.status === 'Processing' && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4"
                  >
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-[10px] font-medium uppercase tracking-wider text-slate-500">Generating Poses...</span>
                      <span className="text-[10px] font-medium text-slate-700">{proj.progress}%</span>
                    </div>
                    <Progress value={proj.progress} className="h-1.5" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </Card>
        ))}
        {projects.length === 0 && (
          <div className="col-span-full py-16 text-center border border-slate-200 rounded-xl bg-slate-50 shadow-sm">
            <ImageIconLucide className="mx-auto h-10 w-10 text-slate-300 mb-4" />
            <p className="text-slate-600 font-medium">No projects yet</p>
            <p className="text-slate-400 text-sm mt-1 mb-4">Start generating diverse poses from a single photo.</p>
            <Button variant="outline" onClick={onCreateNew}>Create your first project</Button>
          </div>
        )}
      </div>
    </div>
  )
}

function Wizard({ onCancel, onComplete }: { onCancel: () => void, onComplete: (data: any) => void }) {
  const [step, setStep] = useState(1)
  const [projectName, setProjectName] = useState('New Batch Job')
  const [image, setImage] = useState<string | null>(null)
  const [selectedPoses, setSelectedPoses] = useState<string[]>([])
  
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      const url = URL.createObjectURL(file)
      setImage(url)
    }
  }

  const togglePose = (id: string) => {
    setSelectedPoses(prev => 
      prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]
    )
  }

  const handleGenerate = () => {
    onComplete({
      name: projectName,
      image,
      poses: selectedPoses
    })
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="flex items-center mb-8">
        <Button variant="ghost" size="sm" onClick={onCancel} className="-ml-2 text-slate-500 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
        </Button>
      </div>

      <div className="flex items-center justify-between mb-8">
        {[1, 2, 3].map((i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-medium text-xs transition-colors duration-300 ${
              step >= i ? 'bg-black text-white shadow-sm' : 'bg-slate-200 text-slate-500'
            }`}>
              {i}
            </div>
            {i < 3 && (
              <div className={`flex-1 h-px mx-4 transition-colors duration-300 ${
                step > i ? 'bg-black' : 'bg-slate-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      <Card className="bg-white border-slate-200 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-8 flex-1 flex flex-col"
            >
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Upload Source Reference</h2>
                <p className="text-sm text-slate-500 mt-1">Provide a clear, front-facing photo of the model in the desired outfit.</p>
              </div>
              
              <div className="mt-8 flex-1 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors p-6 relative">
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleImageUpload} 
                  accept="image/*" 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                
                {image ? (
                  <div className="relative w-full h-full max-h-[300px] flex items-center justify-center">
                    <img src={image} alt="Preview" className="max-w-full max-h-full rounded-lg object-contain shadow-sm" />
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      className="absolute top-2 right-2 opacity-0 hover:opacity-100 group-hover:opacity-100 transition-opacity pointer-events-none"
                    >
                      Change Photo
                    </Button>
                  </div>
                ) : (
                  <div className="text-center pointer-events-none">
                    <div className="w-16 h-16 rounded-full bg-white shadow-sm border border-slate-200 flex items-center justify-center mx-auto mb-4 text-slate-400">
                      <UploadCloud className="w-6 h-6" />
                    </div>
                    <p className="font-medium text-slate-800">Drop your image here</p>
                    <p className="text-slate-500 text-sm mt-1">or click to browse from your computer</p>
                    <p className="text-xs text-slate-400 mt-6">JPG, PNG up to 10MB</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-8 flex-1 flex flex-col"
            >
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Select Target Poses</h2>
                <p className="text-sm text-slate-500 mt-1">Choose up to 10 poses to generate from your source image.</p>
              </div>
              
              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PREDEFINED_POSES.map((pose) => (
                  <label 
                    key={pose.id} 
                    className={`flex items-start p-4 rounded-xl border transition-all cursor-pointer ${
                      selectedPoses.includes(pose.id) 
                        ? 'border-blue-200 bg-blue-50/50' 
                        : 'border-slate-200 hover:border-slate-300 bg-white opacity-90'
                    }`}
                  >
                    <Checkbox 
                      checked={selectedPoses.includes(pose.id)} 
                      onChange={() => togglePose(pose.id)} 
                      className="mt-0.5"
                    />
                    <div className="ml-3">
                      <span className="font-medium text-sm block leading-none text-slate-900">{pose.label}</span>
                      <span className="text-xs text-slate-500 mt-1.5 block">Standard studio lighting</span>
                    </div>
                  </label>
                ))}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="p-8 flex-1 flex flex-col"
            >
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Review & Generate</h2>
                <p className="text-sm text-slate-500 mt-1">Confirm your settings before starting the batch job.</p>
              </div>
              
              <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 flex-1">
                <div className="space-y-6">
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Project Name</label>
                    <input 
                      type="text" 
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      className="w-full bg-transparent border-b border-slate-200 py-2 focus:outline-none focus:border-slate-900 font-medium text-lg text-slate-900 transition-colors"
                      placeholder="e.g. Summer Collection Polo"
                    />
                  </div>
                  
                  <div>
                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Prompt Logic Preview</label>
                    <div className="bg-slate-900 border-none rounded-xl p-4 font-mono text-[11px] leading-relaxed text-slate-300">
                      <span className="text-slate-500 font-bold uppercase text-[10px]"># Part 1 (Static base prompt)</span><br/>
                      <span className="italic text-white">"A young handsome asian male model wearing the same polo shirt,</span> <br/><br/>
                      <span className="text-slate-500 font-bold uppercase text-[10px]"># Part 2 (Dynamic injection)</span><br/>
                      <span className="text-blue-400 font-medium break-words">[{selectedPoses.length > 0 ? selectedPoses.map(id => PREDEFINED_POSES.find(p => p.id === id)?.label).join(', ') : '...'}]</span><br/><br/>
                      <span className="text-slate-500 font-bold uppercase text-[10px]"># Part 3 (Static style constrain)</span><br/>
                      <span className="italic text-white">, same model, same outfit, same indoor background... realistic, 4k."</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">Batch Summary</label>
                  <Card className="shadow-none border-slate-200">
                    <CardContent className="p-4 flex gap-4">
                      {image && (
                        <div className="w-20 h-24 rounded bg-slate-100 overflow-hidden shrink-0">
                          <img src={image} className="w-full h-full object-cover" alt="Source" />
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary">{selectedPoses.length} Poses Selected</Badge>
                          <Badge variant="outline">Hi-Res 4K</Badge>
                        </div>
                        <ul className="text-xs text-slate-600 space-y-1 mt-3">
                          {selectedPoses.slice(0, 3).map(id => (
                            <li key={id} className="flex items-center before:content-[''] before:w-1 before:h-1 before:bg-slate-300 before:rounded-full before:mr-2">
                              {PREDEFINED_POSES.find(p => p.id === id)?.label}
                            </li>
                          ))}
                          {selectedPoses.length > 3 && (
                            <li className="text-slate-400 italic pl-3">+ {selectedPoses.length - 3} more</li>
                          )}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center mt-auto">
          <Button 
            variant="ghost" 
            onClick={() => setStep(s => Math.max(1, s - 1))}
            disabled={step === 1}
            className="text-slate-500 hover:text-slate-900"
          >
            Previous
          </Button>
          
          <div className="flex gap-3 text-sm">
            {step < 3 ? (
              <Button 
                onClick={() => setStep(s => Math.min(3, s + 1))}
                disabled={(step === 1 && !image) || (step === 2 && selectedPoses.length === 0)}
              >
                Continue
              </Button>
            ) : (
              <Button onClick={handleGenerate} className="bg-blue-600 hover:bg-blue-700 text-white">
                <Loader2 className="w-4 h-4 mr-2 hidden" /> Generate Batch
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}

function ProjectDetails({ project, onBack }: { project: Project, onBack: () => void }) {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4 border-b border-slate-200 pb-6">
        <Button variant="ghost" size="icon" onClick={onBack} className="text-slate-500 rounded-full hover:bg-slate-100 hover:text-slate-900">
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{project.name}</h1>
          <p className="text-sm text-slate-500 mt-1">Generated {project.poses.length} poses • {project.date}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="lg:col-span-1 space-y-4">
          <div className="text-sm font-semibold text-slate-900 border-b border-slate-200 pb-2">Original Reference</div>
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/5] shadow-sm">
            {project.originalImage ? (
              <img src={project.originalImage} alt="Original" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <ImageIconLucide className="w-8 h-8 text-slate-300" />
              </div>
            )}
          </div>
        </div>
        
        <div className="lg:col-span-3 space-y-4">
          <div className="text-sm font-semibold text-slate-900 border-b border-slate-200 pb-2">Generated Outputs</div>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
            {project.poses.map((poseId) => {
              const poseLabel = PREDEFINED_POSES.find(p => p.id === poseId)?.label || poseId
              const mockUrl = `https://picsum.photos/seed/${project.id}_${poseId}/400/500`
              return (
                <div key={poseId} className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 aspect-[4/5] shadow-sm">
                  <img src={mockUrl} alt={poseLabel} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end">
                    <div className="p-4 w-full">
                      <p className="text-xs font-medium text-white truncate">{poseLabel}</p>
                    </div>
                  </div>
                </div>
              )
            })}
            {project.poses.length === 0 && (
              <div className="col-span-full py-12 text-center text-slate-500 text-sm border border-dashed border-slate-200 rounded-xl bg-slate-50">
                No poses were selected for this project.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
