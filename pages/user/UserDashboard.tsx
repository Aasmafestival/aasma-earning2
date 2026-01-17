import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Task, TaskType, Ad } from '../../types';
import { Card, Button, Modal, Checkbox } from '../../components/ui/Shared';
import { Timer, Download, PlayCircle, Newspaper, AlertCircle, RefreshCw, Trophy, X, ExternalLink, MousePointerClick } from 'lucide-react';

export const UserHome: React.FC = () => {
  const { settings, tasks, completeTask, ads, currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<TaskType>(TaskType.NEWS);
  
  // Task Flow State
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskStatus, setTaskStatus] = useState<'info' | 'inprogress' | 'success' | 'failed'>('info');
  const [startTime, setStartTime] = useState<number>(0);
  const [termsAccepted, setTermsAccepted] = useState(false);

  // Ad State
  const [activeAd, setActiveAd] = useState<Ad | null>(null);
  // 'playing': Video is running
  // 'endcard': Video finished/skipped, showing last frame + 5s timer
  const [adPhase, setAdPhase] = useState<'playing' | 'endcard'>('playing'); 
  const [endCardTimer, setEndCardTimer] = useState(5);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const filteredTasks = tasks.filter(t => 
      t.type === activeTab && 
      !currentUser?.completedTaskIds?.includes(t.id)
  );

  // Banner Ads Logic
  const topBanner = settings.showCodeAds ? ads.find(a => a.type === 'code' && a.triggerType === 'banner_top') : null;
  const bottomBanner = settings.showCodeAds ? ads.find(a => a.type === 'code' && a.triggerType === 'banner_bottom') : null;

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setTaskStatus('info');
    setTermsAccepted(false);
  };

  const handleStartTask = () => {
      if (!selectedTask) return;
      if (currentUser?.isFlagged) {
          alert('Account flagged. Contact admin.');
          return;
      }
      
      const link = selectedTask.link || '#';
      const now = Date.now();
      setStartTime(now);
      setTaskStatus('inprogress');
      window.open(link, '_blank');
  };

  // CHECK FOR INTERSTITIAL ADS
  const checkForAds = useCallback(() => {
      if (!currentUser) return;
      const currentCount = currentUser.tasksCompleted + 1;
      
      const eligibleAd = ads.find(ad => {
          if (ad.type === 'video' && !settings.showVideoAds) return false;
          if (ad.type === 'code' && !settings.showCodeAds) return false;
          
          if (ad.triggerType === 'task_completion' && ad.triggerThreshold) {
              return currentCount % ad.triggerThreshold === 0;
          }
          return false;
      });

      if (eligibleAd) {
          setActiveAd(eligibleAd);
          setAdPhase('playing');
          // Use ad specific timer or default to 5
          setEndCardTimer(eligibleAd.endCardTimer || 5); 
      }

  }, [ads, currentUser, settings]);

  // Validation Logic
  const validateTaskCompletion = useCallback(() => {
      if (!selectedTask || taskStatus !== 'inprogress' || startTime === 0) return;

      const requiredDuration = (selectedTask.timer || 0) * 1000;
      const elapsed = Date.now() - startTime;

      if (elapsed >= requiredDuration) {
          completeTask(selectedTask.id);
          setTaskStatus('success');
          checkForAds();
      } else {
          setTaskStatus('failed');
      }
  }, [selectedTask, taskStatus, startTime, completeTask, checkForAds]);

  useEffect(() => {
      const handleVisibilityChange = () => {
          if (document.visibilityState === 'visible' && taskStatus === 'inprogress') {
              validateTaskCompletion();
          }
      };
      document.addEventListener('visibilitychange', handleVisibilityChange);
      return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [taskStatus, validateTaskCompletion]);

  // --- AD LOGIC: End Card Timer ---
  useEffect(() => {
      let interval: any;
      if (activeAd && adPhase === 'endcard') {
          interval = setInterval(() => {
              setEndCardTimer((prev) => {
                  if (prev <= 1) {
                      setActiveAd(null); // Auto close after timer
                      return 0;
                  }
                  return prev - 1;
              });
          }, 1000);
      }
      return () => clearInterval(interval);
  }, [activeAd, adPhase]);


  const handleTryAgain = () => {
      setTaskStatus('info');
      setStartTime(0);
      setTermsAccepted(false);
  };

  const resetModal = () => {
      setSelectedTask(null);
      setTaskStatus('info');
      setStartTime(0);
      setTermsAccepted(false);
      setActiveAd(null);
  };

  const handleAdClick = () => {
      if (activeAd?.redirectUrl) {
          window.open(activeAd.redirectUrl, '_blank');
      }
  };

  // Triggered when video ends OR user clicks "Close" (Cut)
  const triggerEndCard = () => {
      setAdPhase('endcard');
      if (videoRef.current) {
          videoRef.current.pause(); // Ensure it pauses on the frame
      }
  };

  return (
    <div className="pb-24 pt-20 px-4 min-h-screen bg-black text-white">
      
      {/* Top Banner Ad */}
      {topBanner && (
          <div className="mb-6 mx-auto max-w-md w-full overflow-hidden rounded-xl bg-zinc-900 border border-zinc-800 text-center">
              <div dangerouslySetInnerHTML={{ __html: topBanner.content }} />
              <div className="bg-zinc-950 text-[10px] text-zinc-600 py-1 uppercase tracking-widest">Sponsored</div>
          </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2 scrollbar-hide">
        {[
            { id: TaskType.NEWS, label: 'News Task', icon: Newspaper },
            { id: TaskType.APP, label: 'App Task', icon: Download },
            { id: TaskType.WATCH, label: 'Watch Task', icon: PlayCircle },
        ].map((tab) => (
            <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TaskType)}
                className={`flex items-center gap-2 px-6 py-3 rounded-full whitespace-nowrap transition-all ${activeTab === tab.id ? 'bg-emerald-600 text-white' : 'bg-zinc-900 text-zinc-400'}`}
            >
                <tab.icon size={18} />
                <span className="font-medium">{tab.label}</span>
            </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredTasks.length === 0 && <p className="text-zinc-500 text-center mt-10">No tasks available in this category.</p>}
        
        {filteredTasks.map(task => (
            <Card key={task.id} className="p-4 flex gap-4 items-center bg-zinc-900/50 hover:bg-zinc-900 transition-colors">
                <img src={task.image} alt={task.title} className="w-16 h-16 rounded-lg object-cover bg-zinc-800" />
                <div className="flex-1">
                    <h3 className="font-bold text-lg">{task.title}</h3>
                    <div className="flex items-center gap-3 text-sm text-zinc-400 mt-1">
                        <span className="flex items-center gap-1 text-emerald-400"><div className="w-4 h-4 rounded-full bg-yellow-500 flex items-center justify-center text-[10px] text-black font-bold">C</div> {task.reward}</span>
                        {task.timer && <span className="flex items-center gap-1"><Timer size={14}/> {task.timer}s</span>}
                    </div>
                </div>
                <Button onClick={() => handleTaskClick(task)} className="bg-emerald-600/20 text-emerald-500 hover:bg-emerald-600 hover:text-white">
                    Start
                </Button>
            </Card>
        ))}
      </div>

      {/* Bottom Banner Ad */}
      {bottomBanner && (
          <div className="mt-8 mx-auto max-w-md w-full overflow-hidden rounded-xl bg-zinc-900 border border-zinc-800 text-center">
              <div dangerouslySetInnerHTML={{ __html: bottomBanner.content }} />
              <div className="bg-zinc-950 text-[10px] text-zinc-600 py-1 uppercase tracking-widest">Sponsored</div>
          </div>
      )}

      {/* Task Review Modal */}
      <Modal 
        isOpen={!!selectedTask} 
        onClose={resetModal} 
        title={taskStatus === 'success' ? 'Task Completed' : 'Task Details'}
      >
        <div className="text-center">
            {/* Info Step */}
            {taskStatus === 'info' && selectedTask && (
                <div className="flex flex-col h-full">
                    <img src={selectedTask.image} alt="" className="w-24 h-24 rounded-xl mx-auto mb-4 object-cover border-2 border-zinc-800 shadow-xl" />
                    <h2 className="text-2xl font-bold text-white mb-1">{selectedTask.title}</h2>
                    <p className="text-emerald-500 font-bold mb-6">Earn {selectedTask.reward} Coins</p>
                    <div className="bg-zinc-800/50 p-4 rounded-xl mb-6 text-left border border-zinc-800">
                        <h4 className="font-bold text-white mb-2 text-sm uppercase tracking-wider">Instructions</h4>
                        <ul className="text-sm text-zinc-400 list-disc pl-4 space-y-1">
                            <li>Click "Start Task" to open the link.</li>
                            <li>Stay on the page for <strong>{selectedTask.timer} seconds</strong>.</li>
                        </ul>
                        <div className="pt-4 mt-4 border-t border-zinc-700/50">
                             <Checkbox label="I accept terms and conditions" checked={termsAccepted} onChange={setTermsAccepted} />
                        </div>
                    </div>
                    <Button onClick={handleStartTask} disabled={!termsAccepted} className="w-full py-4 text-lg font-bold shadow-emerald-900/20">
                        Start Task
                    </Button>
                </div>
            )}

            {/* In Progress Step */}
            {taskStatus === 'inprogress' && selectedTask && (
                <div className="py-8">
                    <div className="w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center mx-auto mb-6 animate-pulse">
                        <Timer size={40} className="text-emerald-500" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Tracking Activity...</h3>
                    <p className="text-zinc-400 mb-8 px-4">
                        Please stay on the task page. We are automatically tracking your session time.
                    </p>
                    <Button onClick={validateTaskCompletion} variant="secondary" className="w-full py-3">
                        I have completed the task
                    </Button>
                </div>
            )}

            {/* Success Step */}
            {taskStatus === 'success' && selectedTask && (
                <div className="py-8 animate-in fade-in zoom-in duration-300">
                     <div className="w-24 h-24 mx-auto mb-6 text-yellow-500">
                        <Trophy size={96} strokeWidth={1} />
                     </div>
                     <h2 className="text-2xl font-bold text-white mb-2">Success!</h2>
                     <p className="text-zinc-400 mb-8">You have earned <span className="text-emerald-500 font-bold">{selectedTask.reward} Coins</span></p>
                     <Button onClick={resetModal} className="w-full">Claim & Continue</Button>
                </div>
            )}

            {/* Failed Step */}
            {taskStatus === 'failed' && (
                <div className="py-8 animate-in shake duration-300">
                    <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto mb-6">
                        <AlertCircle size={40} className="text-red-500" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">Task Failed</h3>
                    <p className="text-zinc-400 mb-8 px-4">You returned too early!</p>
                    <Button onClick={handleTryAgain} variant="secondary" className="w-full gap-2 flex items-center justify-center">
                        <RefreshCw size={18} /> Try Again
                    </Button>
                </div>
            )}
        </div>
      </Modal>

      {/* NEW VIDEO AD SYSTEM - FULL SCREEN PREMIUM UI */}
      {activeAd && (
          <div className="fixed inset-0 z-[100] h-screen w-screen bg-black flex items-center justify-center animate-in fade-in duration-300">
              {/* Blurred Background for Ambiance */}
              {activeAd.type === 'video' && (
                  <div className="absolute inset-0 overflow-hidden opacity-30 blur-3xl pointer-events-none">
                       <video src={activeAd.content} className="w-full h-full object-cover" muted loop autoPlay />
                  </div>
              )}

              <div 
                // Touch Screen Logic for End Card
                onClick={adPhase === 'endcard' ? handleAdClick : undefined}
                className={`w-full h-full md:max-w-lg md:h-auto md:max-h-[90vh] bg-zinc-900 md:rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl relative flex flex-col ${adPhase === 'endcard' ? 'cursor-pointer ring-2 ring-emerald-500/50' : ''}`}
              >
                  
                  {/* Header: Advertisement Label */}
                  <div className="bg-zinc-950 p-2 text-center flex justify-between items-center border-b border-zinc-800 absolute top-0 left-0 right-0 z-20 bg-opacity-90 backdrop-blur-sm">
                      <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold pl-2">Advertisement</span>
                      
                      {/* Close/Skip Button: In Playing phase, it cuts to End Card. In End Card, it shows timer. */}
                      {adPhase === 'playing' ? (
                          <button onClick={triggerEndCard} className="bg-black/50 text-white p-1.5 rounded-full hover:bg-black/80 transition-colors">
                              <X size={20} />
                          </button>
                      ) : (
                          <span className="text-xs text-red-500 font-bold pr-2 animate-pulse bg-black/50 px-2 py-1 rounded-lg">Closing in {endCardTimer}s</span>
                      )}
                  </div>

                  {/* VIDEO AD CONTENT */}
                  {activeAd.type === 'video' && (
                      <div className="relative bg-black w-full h-full flex flex-col">
                          {/* Video Player */}
                          <div className="relative flex-1 bg-black flex items-center justify-center">
                              <video 
                                ref={videoRef}
                                src={activeAd.content} 
                                autoPlay 
                                className="w-full h-full object-contain max-h-screen" 
                                controls={false} 
                                playsInline
                                onEnded={triggerEndCard} // Video Ends -> Trigger End Card
                              />
                              
                              {/* End Card Overlay (Full Touch) */}
                              {adPhase === 'endcard' && (
                                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px] z-10 animate-in fade-in duration-500">
                                      <div className="bg-emerald-600 text-white px-8 py-4 rounded-full font-bold shadow-2xl shadow-emerald-500/50 flex items-center gap-2 animate-bounce">
                                          <MousePointerClick size={28} /> 
                                          <span className="text-lg uppercase tracking-wide">{activeAd.buttonText || 'Install Now'}</span>
                                      </div>
                                  </div>
                              )}
                          </div>
                          
                          {/* Bottom Action Area */}
                          <div className="p-4 bg-zinc-900 border-t border-zinc-800 flex items-center justify-between gap-4 z-20">
                              <div className="flex-1">
                                  <h3 className="font-bold text-white text-base line-clamp-1">{activeAd.name}</h3>
                                  <p className="text-xs text-zinc-500">Sponsored • Video Ad</p>
                              </div>
                              
                              {activeAd.buttonText && (
                                  <Button 
                                    onClick={(e) => { e.stopPropagation(); handleAdClick(); }}
                                    className="px-6 py-3 text-sm font-bold shadow-lg shadow-emerald-500/10 flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500"
                                  >
                                      {activeAd.buttonText} <ExternalLink size={16}/>
                                  </Button>
                              )}
                          </div>
                      </div>
                  )}

                  {/* CODE AD (Standard) */}
                  {activeAd.type === 'code' && (
                      <div className="relative h-full flex items-center justify-center bg-white">
                           <div className="absolute top-2 right-2 z-10">
                                <button onClick={() => setActiveAd(null)} className="bg-black/50 text-white p-2 rounded-full"><X size={20}/></button>
                           </div>
                           <div className="p-8 text-center">
                               <div dangerouslySetInnerHTML={{ __html: activeAd.content }} />
                           </div>
                      </div>
                  )}
              </div>
          </div>
      )}

    </div>
  );
};