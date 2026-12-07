import React, { useEffect, useState } from 'react';
import {
  Camera,
  CameraOff,
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Chat } from '../types/chat';
import { formatDuration } from '../utils/chatLogic';
import { Avatar } from './Avatar';

interface CallModalProps {
  chat: Chat;
  callType: 'voice' | 'video';
  onEndCall: (durationSec: number) => void;
}

export const CallModal: React.FC<CallModalProps> = ({
  chat,
  callType,
  onEndCall,
}) => {
  const [status, setStatus] = useState<'ringing' | 'connected'>('ringing');
  const [durationSec, setDurationSec] = useState(0);
  const [muted, setMuted] = useState(false);
  const [speaker, setSpeaker] = useState(true);
  const [cameraOn, setCameraOn] = useState(callType === 'video');

  useEffect(() => {
    const ringTimer = window.setTimeout(() => {
      setStatus('connected');
    }, 1800);
    return () => window.clearTimeout(ringTimer);
  }, []);

  useEffect(() => {
    if (status !== 'connected') return;
    const secTimer = window.setInterval(() => {
      setDurationSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(secTimer);
  }, [status]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${callType === 'video' ? 'Video' : 'Voice'} call with ${chat.name}`}
      className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="relative w-full max-w-md rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl p-6 flex flex-col items-center text-center">
        {/* Simulated Local Camera Preview */}
        {cameraOn && (
          <div className="w-full h-44 rounded-2xl mb-5 overflow-hidden relative bg-gradient-to-br from-indigo-900/70 via-slate-900 to-cyan-900/60 border border-slate-700/80 flex items-center justify-center">
            <div className="flex flex-col items-center gap-2">
              <Avatar
                src={chat.avatarUrl}
                initials={chat.avatarInitials}
                gradient={chat.avatarGradient}
                alt={chat.name}
                size="lg"
              />
              <span className="text-[11px] font-medium text-cyan-300">
                HD Encrypted Video Preview
              </span>
            </div>
            <div className="absolute bottom-2.5 right-2.5 w-16 h-12 rounded-xl bg-slate-800/90 border border-slate-600/70 flex items-center justify-center text-[10px] text-slate-300 font-medium">
              You
            </div>
          </div>
        )}

        {!cameraOn && (
          <div className="my-5 relative">
            <div className="p-2 rounded-full bg-gradient-to-tr from-indigo-500/30 to-cyan-400/30">
              <Avatar
                src={chat.avatarUrl}
                initials={chat.avatarInitials}
                gradient={chat.avatarGradient}
                alt={chat.name}
                size="xl"
              />
            </div>
          </div>
        )}

        <h3 className="font-display font-bold text-xl text-white">
          {chat.name}
        </h3>
        <p className="mt-1 text-sm text-slate-300">
          {status === 'ringing' ? (
            <span>Ringing...</span>
          ) : (
            <span className="font-mono-num text-cyan-400 font-semibold">
              {formatDuration(durationSec)}
            </span>
          )}
        </p>

        {/* Call Controls */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
              muted
                ? 'bg-white text-slate-900'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {muted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setSpeaker((s) => !s)}
            aria-label={speaker ? 'Mute speaker' : 'Enable speaker'}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
              !speaker
                ? 'bg-white text-slate-900'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {speaker ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => setCameraOn((c) => !c)}
            aria-label={cameraOn ? 'Turn off camera' : 'Turn on camera'}
            className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
              cameraOn
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
            }`}
          >
            {cameraOn ? <Camera className="w-5 h-5" /> : <CameraOff className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => onEndCall(status === 'connected' ? durationSec : 0)}
            aria-label="End call"
            className="w-12 h-12 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-600/30 transition-colors"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
