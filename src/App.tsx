import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { EventsView } from './components/EventsView';
import { Footer } from './components/Footer';
import { GuestView } from './components/GuestView';
import {
  BackgroundStudyChair,
  BackgroundWavyPinTrail,
  HomeView,
} from './components/HomeView';
import { Navbar } from './components/Navbar';
import { StaffSectionTab, StaffView } from './components/StaffView';
import { StudyGirlOverlay } from './components/StudyGirlOverlay';
import { TeamView } from './components/TeamView';
import { useUseatifyStore } from './hooks/useUseatifyStore';
import { AppTab } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [staffSection, setStaffSection] = useState<StaffSectionTab>('facilities');

  const {
    facilities,
    teamMembers,
    reviews,
    minigameEntries,
    isStaffAuthenticated,
    customFacilityImages,
    customMemberImages,
    introVideoUrl,
    studyAudioUrl,
    studyAudioName,
    updateFacilityOccupied,
    adjustFacilityOccupied,
    addReview,
    updateReviewStatus,
    deleteReview,
    addMinigameEntry,
    updateMinigameEntryStatus,
    deleteMinigameEntry,
    loginStaff,
    logoutStaff,
    saveFacilityImage,
    resetFacilityImage,
    updateTeamMember,
    saveMemberImage,
    clearMemberImage,
    saveIntroVideo,
    clearIntroVideo,
    saveStudyAudio,
    clearStudyAudio,
  } = useUseatifyStore();

  const handleSelectTab = (tab: AppTab) => {
    setActiveTab(tab);
    if (tab === 'staff') {
      setStaffSection('facilities');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToMediaManager = () => {
    setStaffSection('media');
    setActiveTab('staff');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#FFF9E7] text-[#31563C]">
      {/* Ambient background layers (z-0, behind all foreground content) */}
      <BackgroundWavyPinTrail />
      <BackgroundStudyChair />
      <StudyGirlOverlay
        studyAudioUrl={studyAudioUrl}
        onNavigateToMedia={handleNavigateToMediaManager}
      />

      <Navbar activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main className="relative z-10 flex-1 pointer-events-none">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none"
          >
            {activeTab === 'home' && (
              <HomeView
                facilities={facilities}
                introVideoUrl={introVideoUrl}
                onNavigate={handleSelectTab}
                onNavigateToVideoManager={handleNavigateToMediaManager}
              />
            )}
            {activeTab === 'guest' && (
              <GuestView
                facilities={facilities}
                reviews={reviews}
                onAddReview={addReview}
              />
            )}
            {activeTab === 'team' && <TeamView teamMembers={teamMembers} />}
            {activeTab === 'events' && (
              <EventsView
                entries={minigameEntries}
                onAddEntry={addMinigameEntry}
              />
            )}
            {activeTab === 'staff' && (
              <StaffView
                facilities={facilities}
                teamMembers={teamMembers}
                reviews={reviews}
                minigameEntries={minigameEntries}
                isAuthenticated={isStaffAuthenticated}
                customFacilityImages={customFacilityImages}
                customMemberImages={customMemberImages}
                introVideoUrl={introVideoUrl}
                studyAudioUrl={studyAudioUrl}
                studyAudioName={studyAudioName}
                initialSection={staffSection}
                onLogin={loginStaff}
                onLogout={logoutStaff}
                onAdjustOccupied={adjustFacilityOccupied}
                onSetOccupied={updateFacilityOccupied}
                onSaveFacilityImage={saveFacilityImage}
                onResetFacilityImage={resetFacilityImage}
                onUpdateTeamMember={updateTeamMember}
                onSaveMemberImage={saveMemberImage}
                onClearMemberImage={clearMemberImage}
                onSaveIntroVideo={saveIntroVideo}
                onClearIntroVideo={clearIntroVideo}
                onSaveStudyAudio={saveStudyAudio}
                onClearStudyAudio={clearStudyAudio}
                onUpdateReviewStatus={updateReviewStatus}
                onDeleteReview={deleteReview}
                onUpdateMinigameStatus={updateMinigameEntryStatus}
                onDeleteMinigameEntry={deleteMinigameEntry}
                onSwitchToGuest={() => handleSelectTab('guest')}
                onSwitchToHome={() => handleSelectTab('home')}
                onSwitchToTeam={() => handleSelectTab('team')}
                onSwitchToEvents={() => handleSelectTab('events')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onSelectTab={handleSelectTab} />
    </div>
  );
}
