import { useCallback, useEffect, useRef, useState, type DragEvent, type FormEvent, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  Bot,
  Clapperboard,
  Download,
  Film,
  ImagePlus,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Trash2,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { PRESETS, getPreset, SHOWCASE_ITEMS, type PresetId, type ShowcaseItem } from '@/lib/presets';
import { classifyUserIntent, generateOrEditPollinationsImage, sendChatMessage, type ChatMessage } from '@/lib/pollinations';
import { saveRender } from '@/lib/renders';
import { createThumbnail } from '@/lib/thumbnail';
import { readFileAsDataUrl } from '@/lib/fileReader';
import { generate3DVideo, isRenderSupported } from '@/lib/renderEngine';
import {
  generateSceneVideoUrl,
  generateUltraAiVideo,
  hasUsedFreeUltraTrial,
  type UltraModelId,
} from '@/lib/apiKeys';
import InfoSection from '@/components/workspace/InfoSection';
import HeroShowcase from '@/components/workspace/HeroShowcase';
import { FREE_SCENES_LIMIT, incrementFreeScenesUsed, readFreeScenesUsed } from '@/lib/freeRenders';
import StudioRetouchPanel, { DEFAULT_RETOUCH, buildCssFilter, type RetouchSettings } from '@/components/workspace/StudioRetouchPanel';

export interface WorkspaceDraft {
  id: number;
  prompt: string;
  presetId: PresetId;
  imageUrl: string | null;
}

interface WorkspaceViewProps {
  draft: WorkspaceDraft | null;
  freeRendersLeft: number;
  totalFreeLimit: number;
  isVip: boolean;
  onOpenVip: () => void;
  onRenderStarted: () => void;
  onShowcaseLoad: (item: ShowcaseItem) => void;
}

type RenderPhase = 'idle' | 'rendering' | 'done';
type EngineMode = 'glow-3d' | 'instant-scene' | 'ultra-ai' | 'ai-chat';

interface DisplayMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  imageUrl?: string;
  isRender?: boolean;
  failed?: boolean;
}

interface RenderedMessage extends DisplayMessage {
  isRender: true;
  presetId: PresetId;
  videoUrl: string;
  engineLabel?: string;
  saveState: 'saving' | 'saved' | 'failed';
  notFound?: boolean;
}

const RENDER_STAGES = [
  'Analyzing subject & prompt',
  'Generating 3D camera motion',
  'Applying lighting & depth grade',
  'Rendering high-retention frames',
  'Finalizing video stream',
];
const MAX_HISTORY = 20;
const SUGGESTIONS = [
  'Cyberpunk Lamborghini drifting through neon Swiss Alps at night',
  'Anime character walking in glowing Tokyo rain, cinematic camera',
  'Futuristic 3D crystal mascot floating in pink volumetric light',
];
const CHAT_SUGGESTIONS = [
  'How do I turn my character photo into a 3D motion video?',
  'Write 3 viral cyberpunk video prompts for me',
  'What is the difference between Ultra AI, Instant Scene, and FineTouch?',
];
export default function WorkspaceView({
  draft,
  isVip,
  onOpenVip,
  onRenderStarted,
  onShowcaseLoad,
}: WorkspaceViewProps) {
  const [messages, setMessages] = useState<DisplayMessage[]>([]);
  const [draftText, setDraftText] = useState('');
  const [draftImage, setDraftImage] = useState<string | null>(null);
  const [presetId, setPresetId] = useState<PresetId>(PRESETS.at(0)!.id);
const [engineMode, setEngineMode] = useState<EngineMode>('glow-3d');



  const [ultraModel, setUltraModel] = useState<UltraModelId>('luma-ray2');
  const [freeUltraUsed] = useState<boolean>(() => hasUsedFreeUltraTrial());

  const [isSending, setIsSending] = useState(false);
  const [renderPhase, setRenderPhase] = useState<RenderPhase>('idle');
  const [renderProgress, setRenderProgress] = useState(0);
  const [fullscreenImageUrl, setFullscreenImageUrl] = useState<string | null>(null);

  const nextIdRef = useRef(1);
  const renderCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const cancelRenderRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const listEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isSending, renderPhase, scrollToBottom]);

  useEffect(() => {
    if (!draft) return;
    setDraftText(draft.prompt);
    setPresetId(draft.presetId);
    setDraftImage(draft.imageUrl);
  }, [draft]);

  const requestReply = async (history: DisplayMessage[]) => {
    setIsSending(true);
    const payload: ChatMessage[] = history
      .filter((m) => !m.failed && !m.isRender)
      .slice(-MAX_HISTORY)
      .map(({ role, content }) => ({ role, content }));
    try {
      const reply = await sendChatMessage(payload);
      setMessages((c) => [...c, { id: nextIdRef.current++, role: 'assistant', content: reply }]);
    } catch {
      setMessages((c) => [
        ...c,
        {
          id: nextIdRef.current++,
          role: 'assistant',
          content: 'Sorry, I could not answer right now. Please try again in a moment.',
          failed: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setDraftImage(dataUrl);
    } catch {
      /* ignore unreadable files */
    }
  };

  const handleDrop = async (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    await handleFileChange(event.dataTransfer.files.item(0) ?? undefined);
  };

  const clearStaleStates = () => {
    setMessages((c) =>
      c.map((m) =>
        m.isRender
          ? ({
              ...m,
              notFound: false,
              failed: false,
              saveState: m.saveState === 'failed' ? 'saved' : m.saveState,
            } as RenderedMessage)
          : { ...m, failed: false },
      ),
    );
  };
  const startUltraAiRender = async (prompt: string, imageUrl: string | null) => {
    if (!isVip && !localStorage.getItem('faithle3d.entitlements')?.includes('"isVip":true')) {
      onOpenVip();
      return;
    }
    clearStaleStates();
    setRenderProgress(15);
    setRenderPhase('rendering');

    const renderId = nextIdRef.current++;
    const renderMessageId = nextIdRef.current++;
    setMessages((c) => [
      ...c,
      { id: renderId, role: 'user', content: prompt, imageUrl: imageUrl ?? undefined },
      {
        id: renderMessageId,
        role: 'assistant',
        content: prompt,
        isRender: true,
        presetId,
        videoUrl: '',
        engineLabel: 'Ultra AI (Luma / Wan)',
        saveState: 'saving',
      } as RenderedMessage,
    ]);

    const ticker = window.setInterval(() => {
      setRenderProgress((p) => (p < 88 ? p + 4 : p));
    }, 800);

    try {
      const videoUrl = await generateUltraAiVideo(prompt, imageUrl, ultraModel);
      window.clearInterval(ticker);
      setRenderProgress(100);
      onRenderStarted();
      setMessages((c) =>
        c.map((m) =>
          m.id === renderMessageId ? ({ ...m, videoUrl, saveState: 'saved' } as RenderedMessage) : m,
        ),
      );
    } catch {
      window.clearInterval(ticker);
      setMessages((c) =>
        c.map((m) =>
          m.id === renderMessageId ? ({ ...m, videoUrl: '', saveState: 'failed' } as RenderedMessage) : m,
        ),
      );
    } finally {
      setRenderPhase('done');
    }
  };

  const startInstantSceneRender = async (prompt: string): Promise<boolean> => {
    clearStaleStates();
    setRenderProgress(25);
    setRenderPhase('rendering');

    const renderId = nextIdRef.current++;
    const renderMessageId = nextIdRef.current++;
    setMessages((c) => [
      ...c,
      { id: renderId, role: 'user', content: prompt },
      {
        id: renderMessageId,
        role: 'assistant',
        content: prompt,
        isRender: true,
        presetId,
        videoUrl: '',
        engineLabel: 'Instant Scene HD',
        saveState: 'saving',
      } as RenderedMessage,
    ]);

    try {
      let aiSearchQuery = prompt;
      const aiWorkers = [
        'https://workers.dev',
        'https://workers.dev',
      ];
      for (const base of aiWorkers) {
        try {
          const rwRes = await fetch(base + encodeURIComponent(prompt));
          if (rwRes.ok) {
            const rwData = await rwRes.json();
            if (rwData?.query && rwData.query !== 'NONE') {
              aiSearchQuery = rwData.query;
              break;
            }
            if (rwData?.query === 'NONE') {
              aiSearchQuery = '__NOT_FOUND__';
              break;
            }
          }
        } catch {
          // kokeile seuraavaa workeria
        }
      }

      let url = aiSearchQuery === '__NOT_FOUND__' ? '' : await generateSceneVideoUrl(aiSearchQuery);
      if (!url && aiSearchQuery !== '__NOT_FOUND__' && aiSearchQuery.includes(' ')) {
        const lastWord = aiSearchQuery.split(/\s+/).pop() || '';
        if (lastWord.length > 2) {
          url = await generateSceneVideoUrl(lastWord);
        }
      }

      setRenderProgress(100);
      if (!url) {
        setMessages((c) =>
          c.map((m) =>
            m.id === renderMessageId
              ? { ...m, videoUrl: '', notFound: true, saveState: 'saved' }
              : m,
          ),
        );
        return false;
      }

      setMessages((c) =>
        c.map((m) =>
          m.id === renderMessageId ? ({ ...m, videoUrl: url, saveState: 'saved' } as RenderedMessage) : m,
        ),
      );
      return true;
    } catch {
      setMessages((c) =>
        c.map((m) =>
          m.id === renderMessageId ? ({ ...m, videoUrl: '', saveState: 'failed' } as RenderedMessage) : m,
        ),
      );
      return false;
    } finally {
      setRenderPhase('done');
    }
  };
  const startRender = async (prompt: string, imageUrl: string) => {
    clearStaleStates();
    setRenderProgress(5);
    setRenderPhase('rendering');
    onRenderStarted();

    const renderId = nextIdRef.current++;
    const renderMessageId = nextIdRef.current++;
    setMessages((c) => [
      ...c,
      { id: renderId, role: 'user', content: prompt, imageUrl: imageUrl || undefined },
      {
        id: renderMessageId,
        role: 'assistant',
        content: prompt,
        isRender: true,
        presetId,
        videoUrl: '',
        engineLabel: 'FineTouch',
        saveState: 'saving',
        notFound: false,
      } as RenderedMessage,
    ]);

    try {
      let workingImageUrl = imageUrl;
      if (!workingImageUrl || !workingImageUrl.startsWith('data:')) {
        workingImageUrl = await generateOrEditPollinationsImage(prompt, imageUrl || null);
      }
      const thumbnailUrl = await createThumbnail(workingImageUrl).catch(() => workingImageUrl);
      await saveRender({
        id: 'render-' + Date.now(),
        prompt,
        presetId,
        thumbnailUrl,
        videoUrl: '',
        createdAt: Date.now(),
      }).catch(() => {});

      setRenderProgress(100);
      setMessages((c) =>
        c.map((m) =>
          m.id === renderMessageId
            ? ({ ...m, imageUrl: workingImageUrl, notFound: false, saveState: 'saved' } as RenderedMessage)
            : m,
        ),
      );
    } catch {
      setMessages((c) =>
        c.map((m) =>
          m.id === renderMessageId ? ({ ...m, saveState: 'failed' } as RenderedMessage) : m,
        ),
      );
    } finally {
      setRenderPhase('done');
    }
  };

  const animateFineTouchImage = async (message: RenderedMessage) => {
    if (renderPhase === 'rendering' || !message.imageUrl) return;
    if (!isRenderSupported()) return;
    clearStaleStates();
    setRenderProgress(5);
    setRenderPhase('rendering');
    onRenderStarted();

    setMessages((c) =>
      c.map((m) => (m.id === message.id ? ({ ...m, saveState: 'saving' } as RenderedMessage) : m)),
    );

    try {
      const result = await generate3DVideo(renderCanvasRef.current, {
        imageUrl: message.imageUrl,
        presetId: message.presetId,
        prompt: message.content,
        onProgress: (p) => {
          if (!cancelRenderRef.current) setRenderProgress(p);
        },
      });
      const finalVid = (result as { videoUrl?: string })?.videoUrl ?? '';
      setMessages((c) =>
        c.map((m) =>
          m.id === message.id
            ? ({ ...m, videoUrl: finalVid || (m as RenderedMessage).videoUrl, saveState: 'saved' } as RenderedMessage)
            : m,
        ),
      );
    } catch {
      setMessages((c) =>
        c.map((m) =>
          m.id === message.id ? ({ ...m, saveState: 'failed' } as RenderedMessage) : m,
        ),
      );
    } finally {
      setRenderPhase('done');
    }
  };

  const triggerAiCompanion = async (userPrompt: string, modeLabel: string, hasImage: boolean) => {
    const contextMessage: ChatMessage = {
      role: 'user',
      content:
        'I am using Faithle3D Studio in "' +
        modeLabel +
        '" mode. ' +
        (hasImage ? 'I uploaded an image and ' : '') +
        'My prompt is: "' +
        userPrompt +
        '". Give a short, friendly 1-2 sentence response acknowledging what you just created for me and suggest 1 creative tip to make the next video even cooler.',
    };
    try {
      const reply = await sendChatMessage([contextMessage]);
      setMessages((c) => [...c, { id: nextIdRef.current++, role: 'assistant', content: reply }]);
    } catch {
      setMessages((c) => [
        ...c,
        {
          id: nextIdRef.current++,
          role: 'assistant',
          content:
            'Your ' +
            modeLabel +
            ' render for "' +
            userPrompt +
            '" is ready! Tip: try adding camera movement like "slow orbit" or "neon volumetric fog" for your next creation.',
        },
      ]);
    }
  };

  const sendMessage = async () => {
    const text = draftText.trim();
    if ((!text && !draftImage) || isSending || renderPhase === 'rendering') return;

    const intent = await classifyUserIntent(text, Boolean(draftImage));
       const lowerText = text.toLowerCase().replace(/[!.,?]+$/g, '');
    const isSmallTalk = ['hi', 'hello', 'hey', 'yo', 'ok', 'okay', 'thanks', 'thank you', 'cool', 'nice', 'yes', 'no', 'help', 'what can you do', 'who are you', 'how does this work', 'moi', 'hei', 'kiitos', 'joo'].includes(lowerText) || /^(give me|tell me|can you|what|how|why|who|suggest|recommend|idea|ideas)\b/.test(lowerText) || (text.endsWith('?') && text.split(/\s+/).length <= 10);
    const finalIntent = isSmallTalk ? 'chat' : intent;



    if (finalIntent === 'chat') {
      const userMsg: DisplayMessage = {
        id: nextIdRef.current++,
        role: 'user',
        content: text,
        imageUrl: draftImage ?? undefined,
      };
      const nextHistory = [...messages, userMsg];
      setMessages(nextHistory);
      setDraftText('');
      setDraftImage(null);
      await requestReply(nextHistory);
      return;
    }

    const vipActive = isVip || localStorage.getItem('faithle3d.entitlements')?.includes('"isVip":true');
    if (engineMode === 'instant-scene' && !vipActive && readFreeScenesUsed() >= FREE_SCENES_LIMIT) {
      onOpenVip();
      return;
    }
    const prompt = text || '3D cinematic motion scene';
    const currentImage = draftImage;
    setDraftText('');
    setDraftImage(null);

    if (engineMode === 'ultra-ai') {
      if (!vipActive) { onOpenVip(); return; }
      await startUltraAiRender(prompt, currentImage);
      await triggerAiCompanion(prompt, 'Ultra AI', Boolean(currentImage));
      return;
    }
    if (engineMode === 'glow-3d') {
      await startRender(prompt, currentImage || '');
      await triggerAiCompanion(prompt, 'FineTouch', Boolean(currentImage));
      return;
    }


    const found = await startInstantSceneRender(prompt);
    if (!vipActive && found) incrementFreeScenesUsed();
    await triggerAiCompanion(prompt, 'Instant Scene', false);
  };
  const handleSubmit = (event?: FormEvent<HTMLFormElement>) => {
    event?.preventDefault();
    void sendMessage();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      void sendMessage();
    }
  };

  const handleEngineModeChange = (mode: EngineMode) => {
    clearStaleStates();
    setEngineMode(mode);
  };

  const retryLast = () => {
    if (isSending) return;
    const lastIndex = messages.length - 1;
    if (lastIndex < 0 || !messages[lastIndex].failed) return;
    const history = messages.slice(0, lastIndex);
    setMessages(history);
    void requestReply(history);
  };

  const clearChat = () => {
    cancelRenderRef.current = true;
    setMessages([]);
    setRenderPhase('idle');
    setRenderProgress(0);
  };

  const canSend = !isSending && renderPhase !== 'rendering' && (draftText.trim().length > 0 || draftImage !== null);
  const lastMessage = messages[messages.length - 1];
  const canRetry = !isSending && lastMessage?.failed === true;
  const stageIndex = Math.min(RENDER_STAGES.length - 1, Math.floor(renderProgress / (100 / RENDER_STAGES.length)));
  const hasMessages = messages.length > 0;
  const isRendering = renderPhase === 'rendering';
  const vipUser = isVip || (typeof window !== 'undefined' && (localStorage.getItem('faithle3d.entitlements')?.includes('"isVip":true') ?? false));

  return (
    <div className="flex flex-col gap-4" onDragOver={(e) => e.preventDefault()} onDrop={handleDrop}>
      <HeroShowcase />

      <div className="flex h-[calc(100vh-11rem)] min-h-[28rem] flex-col overflow-hidden rounded-2xl border bg-ink-50 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b bg-ink-50 px-4 py-2.5 sm:px-5">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-pink-50 text-pink-500">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <h1 className="text-sm font-bold text-slate-900">AI Video Studio</h1>
          </div>

          <div className="flex flex-wrap items-center gap-1 rounded-xl bg-white text-zinc-900/5 p-1">
            <button
              type="button"
              onClick={() => {
                if (!vipUser) {
                  onOpenVip();
                  return;
                }
                handleEngineModeChange('ultra-ai');
              }}
              className={
                'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all ' +
                (engineMode === 'ultra-ai'
                  ? 'bg-[#ff1e56] text-white shadow-sm'
                  : 'text-zinc-700 hover:text-white')
              }
            >
              <Sparkles className="h-3 w-3" />
              <span>Ultra AI</span>
            </button>

            {engineMode === 'ultra-ai' && (
              <select
                value={ultraModel}
                onChange={(e) => setUltraModel(e.target.value as UltraModelId)}
                aria-label="Select Ultra AI Model"
                className="rounded-lg border border-pink-400/40 bg-pink-50 px-2 py-1 text-[11px] font-bold text-pink-700 outline-none transition-colors hover:border-pink-500 focus:ring-2 focus:ring-pink-500/20"
              >
                <option value="luma-ray2">Luma Ray2</option>
                <option value="wan-2.5">Wan 2.5</option>
                <option value="seedance-2.5">Seedance 2.5</option>
              </select>
            )}

            <button
              type="button"
              onClick={() => handleEngineModeChange('instant-scene')}
              className={
                'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all ' +
                (engineMode === 'instant-scene'
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'text-zinc-700 hover:text-white')
              }
            >
              <Film className="h-3 w-3" />
              <span>Instant Scene</span>
            </button>

            <button
              type="button"
              onClick={() => handleEngineModeChange('glow-3d')}
              className={
                'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all ' +
                (engineMode === 'glow-3d'
                  ? 'bg-zinc-900 text-white shadow-sm'
                  : 'text-zinc-700 hover:text-white')
              }
            >
              <Wand2 className="h-3 w-3" />
              <span>FineTouch</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!vipUser && freeUltraUsed && engineMode === 'ultra-ai' && (
              <button
                type="button"
                onClick={onOpenVip}
                className="rounded-lg bg-pink-50 px-2.5 py-1 text-[11px] font-extrabold text-[#FF1E38] hover:bg-pink-100"
              >
                Unlock Ultra Pack →
              </button>
            )}
            {hasMessages && (
              <button
                type="button"
                onClick={clearChat}
                disabled={isSending || isRendering}
                className="flex items-center gap-1.5 rounded-lg border bg-ink-50 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition-all duration-200 hover:border-red-200 hover:text-red-600 active:scale-95 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
            )}
          </div>
        </div>

        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto px-4 py-5 sm:px-6" aria-live="polite">
          {!hasMessages ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-50 text-pink-500">
                {engineMode === 'ai-chat' ? <Bot className="h-6 w-6" /> : <Sparkles className="h-6 w-6" />}
              </div>
              <p className="text-base font-bold text-white">
                {engineMode === 'ai-chat'
                  ? 'Faithle3D AI Assistant & Prompt Helper'
                  : engineMode === 'ultra-ai'
                    ? 'Generate a Real AI Video from Photo or Prompt'
                    : engineMode === 'instant-scene'
                      ? 'Generate an Instant HD Scene Video'
                      : 'Transform Any Photo or Prompt into 3D Motion'}
              </p>
              <p className="mt-1 max-w-md text-sm text-ink-500">
                {engineMode === 'ai-chat'
                  ? 'Ask anything about 3D video creation, get help using the studio, or generate viral prompts.'
                  : engineMode === 'ultra-ai'
                    ? !vipUser && !freeUltraUsed
                      ? 'Try 1 real AI video generation completely free — upload a photo or describe your scene below.'
                      : 'Powered by Luma Dream Machine & Wan AI. Unlock Ultra Pack for unlimited Ultra Sparks.'
                    : 'Type a prompt below or attach a photo with the plus button to start rendering.'}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                {(engineMode === 'ai-chat' ? CHAT_SUGGESTIONS : SUGGESTIONS).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setDraftText(s)}
                    className="rounded-full border border-ink-200 bg-white text-zinc-900 px-3 py-1 text-[11px] font-medium text-zinc-700 transition hover:border-pink-300 hover:bg-pink-50/40"
                  >
                    {s}
                  </button>
                ))}
              </div>

              {engineMode !== 'ai-chat' && (
                <div className="mt-8 w-full max-w-6xl">
                  <p className="mb-2.5 text-left text-xs font-bold uppercase tracking-[0.2em] text-ink-500">Quick start</p>
                  <div className="grid gap-2.5 sm:grid-cols-3">
                    {SHOWCASE_ITEMS.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onShowcaseLoad(item)}
                        className="group flex items-center gap-3 rounded-xl border bg-ink-50 bg-white text-zinc-900/5/60 p-2.5 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-300 hover:bg-white text-zinc-900 hover:shadow-sm"
                      >
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-[#09090B]">
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            loading="lazy"
                          className="h-full w-full object-cover scale-125"

                          />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">{item.title}</p>
                          <p className="truncate text-[11px] text-ink-500">{item.prompt}</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <ul className="space-y-4">
              {messages.map((message) =>
                message.isRender ? (
                  <RenderMessageBubble
                    key={message.id}
                    message={message as RenderedMessage}
                    onAnimate={(m) => void animateFineTouchImage(m)}
                    animating={isRendering}
         isVip={isVip}

                    onFullscreen={setFullscreenImageUrl}
                    onOpenVip={onOpenVip}
                  />
                ) : (
                  <ChatMessageBubble key={message.id} message={message} />
                ),
              )}
              {isRendering && <RenderProgress progress={renderProgress} label={RENDER_STAGES[stageIndex]} />}
              {isSending && <TypingIndicator />}
            </ul>
          )}
          <div ref={listEndRef} />
        </div>

        <form onSubmit={handleSubmit} className="border-t bg-ink-50 p-3.5 sm:p-4">
          {draftImage && (
            <div className="mb-2.5 inline-flex items-center gap-2.5 rounded-xl border border-pink-200 bg-pink-50/60 p-1.5 pr-3">
              <img src={draftImage} alt="Attached reference" className="h-10 w-10 rounded-lg object-cover" />
              <span className="text-xs font-semibold text-zinc-700">Photo attached</span>
              <button
                type="button"
                onClick={() => setDraftImage(null)}
                aria-label="Remove attached photo"
                className="flex h-5 w-5 items-center justify-center rounded-full text-ink-500 hover:bg-white hover:text-zinc-900"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {canRetry && (
            <div className="mb-2.5 flex items-center justify-between rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs text-red-700">
              <span className="flex items-center gap-1.5">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                Reply failed to send.
              </span>
              <button
                type="button"
                onClick={retryLast}
                className="flex items-center gap-1 font-semibold underline-offset-2 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Retry
              </button>
            </div>
          )}

          <div className="flex items-end gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => void handleFileChange(e.target.files?.[0])}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isSending || isRendering}
              aria-label="Attach photo"
              title="Attach photo"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-ink-200 bg-white text-zinc-700 transition-colors hover:border-pink-300 hover:text-pink-600 disabled:opacity-40"
            >
              <ImagePlus className="h-4 w-4" />
            </button>

            <textarea
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                engineMode === 'ai-chat'
                  ? 'Ask Faithle3D AI Assistant anything...'
                  : 'Describe your scene in plain words...'
              }
              rows={1}
              aria-label="Prompt input"
              className="max-h-32 min-h-[2.75rem] flex-1 resize-none rounded-xl border border-ink-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition-colors placeholder:text-ink-400 focus:border-pink-400"
            />

            <button
              type="submit"
              disabled={!canSend}
              aria-label="Generate"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white transition-all hover:bg-[#ff1e56] active:scale-95 disabled:opacity-35"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>

      <canvas ref={renderCanvasRef} className="hidden" />
      <InfoSection />

      {fullscreenImageUrl &&
        createPortal(
          <div
            onClick={() => setFullscreenImageUrl(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setFullscreenImageUrl(null)}
              aria-label="Close fullscreen"
              className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={fullscreenImageUrl}
              alt="Fullscreen preview"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[90vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
            />
          </div>,
          document.body,
        )}
    </div>
  );
}

function ChatMessageBubble({ message }: { message: DisplayMessage }) {
  const isUser = message.role === 'user';
  return (
    <li className={'flex items-start gap-3 animate-fade-up ' + (isUser ? 'flex-row-reverse' : '')}>
      <div
        className={
          'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ' +
          (isUser ? 'bg-zinc-900 text-white' : 'bg-pink-50 text-pink-500')
        }
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div
        className={
          'max-w-[78%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed shadow-xs ' +
          (isUser
            ? 'rounded-tr-md bg-[#ff1e56] font-medium text-white'
            : 'rounded-tl-md border bg-white text-zinc-800')
        }
      >
        {message.imageUrl && (
          <img src={message.imageUrl} alt="Uploaded" className="mb-2 max-h-40 rounded-lg object-cover" />
        )}
        <p className="whitespace-pre-wrap">{message.content}</p>
      </div>
    </li>
  );
}
function RenderMessageBubble({
  message,
  isVip,
  onAnimate,
  onFullscreen,
  animating,
  onOpenVip,
}: {
  message: RenderedMessage;
  isVip: boolean;
  onAnimate: (message: RenderedMessage) => void;
  onFullscreen: (url: string) => void;
  animating: boolean;
  onOpenVip: () => void;
}) {

  const preset = getPreset(message.presetId) ?? PRESETS.at(0)!;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [retouch, setRetouch] = useState<RetouchSettings>(DEFAULT_RETOUCH);
  const [imageSrc, setImageSrc] = useState(message.imageUrl);
  const [imageStatus, setImageStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    setImageSrc(message.imageUrl);
    setImageStatus(message.imageUrl ? 'loading' : 'failed');
  }, [message.imageUrl]);

  const handleImageError = () => {
    const fallback =
      'https://' +
      'flat-queen-4e0d.bobzombi67.workers.dev/?prompt=' +
      encodeURIComponent(message.content || '3d render') +
      '&seed=' +
      Date.now();
    if (imageSrc !== fallback) {
      setImageSrc(fallback);
      setImageStatus('loading');
    } else {
      setImageStatus('failed');
    }
  };

  const handlePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleDownload = async () => {
    if (!message.videoUrl) return;
    try {
      const response = await fetch(message.videoUrl);
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = blobUrl;
      a.download = 'faithle3d-' + preset.id + '-' + message.id + '.mp4';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(blobUrl);
    } catch {
      const a = document.createElement('a');
      a.href = message.videoUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.download = 'faithle3d-' + preset.id + '-' + message.id + '.mp4';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  };
const isVipForWatermark = isVip;


  const handleDownloadImage = async () => {
    if (!message.imageUrl) return;

    const triggerDownload = (href: string) => {
      const a = document.createElement('a');
      a.href = href;
      a.download = `faithle3d-${Date.now()}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    };

    try {
      const response = await fetch(message.imageUrl);
      const blob = await response.blob();
      const localUrl = URL.createObjectURL(blob);

      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || 1024;
          canvas.height = img.naturalHeight || 1024;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.filter = buildCssFilter(retouch);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            ctx.filter = 'none';

            if (!isVipForWatermark) {
              drawFaithleWatermark(ctx, canvas.width, canvas.height);
            }
          }
          triggerDownload(canvas.toDataURL('image/jpeg', 0.95));
        } finally {
          URL.revokeObjectURL(localUrl);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(localUrl);
        triggerDownload(message.imageUrl!);
      };
      img.src = localUrl;
    } catch {
      triggerDownload(message.imageUrl);
    }
  };







  return (
    <li className="flex items-start gap-3 animate-fade-up">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-pink-500">
        <Clapperboard className="h-4 w-4" />
      </div>
      <div className="w-full max-w-[85%] overflow-hidden rounded-2xl rounded-tl-md border bg-ink-50 bg-white shadow-sm">
        <div className="relative overflow-hidden bg-zinc-50">
          {message.videoUrl ? (
            <>
              <video
                ref={videoRef}
                src={message.videoUrl}
                crossOrigin="anonymous"
                className="h-full w-full object-contain transition-[filter] duration-150"
                style={{ filter: buildCssFilter(retouch) }}
                autoPlay
                loop
                muted
                playsInline
                onLoadedData={() => {
                  setIsPlaying(true);
                  void videoRef.current?.play().catch(() => {});
                }}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
              <button
                type="button"
                onClick={handlePlay}
                className={
                  'absolute inset-0 flex items-center justify-center transition-opacity duration-300 ' +
                  (isPlaying ? 'opacity-0 hover:opacity-100' : 'opacity-100')
                }
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {!isPlaying && (
                  <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-zinc-900/90 text-red-600 shadow-lg">
                    <Play className="h-5 w-5" />
                  </span>
                )}
              </button>
            </>
          ) : message.notFound ? (
            <div className="flex min-h-[260px] w-full flex-col items-center justify-center bg-gradient-to-br from-pink-50 via-white to-pink-100 px-6 py-8 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#FF1E56] to-pink-400 text-2xl text-white shadow-lg shadow-pink-500/30">
                <span aria-hidden="true">( ´•ω•` )</span>
              </div>
              <span className="mb-1.5 inline-flex items-center gap-1 rounded-full border border-pink-300 bg-white px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#FF1E56]">
                Faithle3D
              </span>
              <h4 className="text-lg font-black text-zinc-900">Not found in free library</h4>
              <p className="mt-1 max-w-xs text-xs font-medium leading-relaxed text-zinc-600">
                Oops — no free clip matched that prompt, and it did not use one of your free scenes. Try shorter
                English keywords like "neon city", or switch to FineTouch AI to create the visual from scratch!
              </p>
            </div>
          ) : message.engineLabel === 'FineTouch' && message.saveState === 'saving' && !message.imageUrl ? (
            <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-pink-50/60 via-white to-pink-50/40 px-6 py-10 text-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-pink-200 border-t-[#FF1E56]" />
              <span className="text-xs font-bold tracking-wide text-[#FF1E56]">
              Rendering 3D image with Faithle3D Engine...
              </span>
            </div>
          ) : message.imageUrl && imageStatus !== 'failed' ? (
            <div className="relative mx-auto w-fit max-w-full overflow-hidden rounded-2xl">
              {imageStatus !== 'ready' && (
                <div className="flex min-h-[260px] w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-2 border-pink-200 border-t-[#FF1E56]" />
                  <span className="text-xs font-bold tracking-wide text-[#FF1E56]">Rendering 3D image...</span>
                </div>
              )}

              <img
                key={imageSrc}
                src={imageSrc ?? ''}
                alt={message.content}
                onClick={() => imageSrc && onFullscreen(imageSrc)}
                onLoad={() => setImageStatus('ready')}
                onError={handleImageError}
                style={{ filter: buildCssFilter(retouch) }}
                className={
                  'block max-h-[380px] w-auto max-w-full cursor-zoom-in rounded-2xl object-cover transition-[filter] duration-150 ' +
                  (imageStatus === 'ready' ? 'block' : 'hidden')
                }
              />
              {imageStatus === 'ready' && (
                <>
                  <button
                    type="button"
                    onClick={() => imageSrc && onFullscreen(imageSrc)}
                    className="absolute right-3 top-3 rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm transition hover:bg-black/75"
                  >
                    ⛶ Fullscreen
                  </button>
                  {!isVipForWatermark && (
                    <span className="pointer-events-none absolute bottom-3 right-3 select-none rounded-md bg-black/25 px-2.5 py-1 text-[11px] font-black tracking-widest text-white/60 backdrop-blur-[2px]">
                      FAITHLE3D
                    </span>
                  )}
                </>
              )}
            </div>
          ) : (
            <div className="flex min-h-[260px] w-full flex-col items-center justify-center rounded-2xl border border-pink-100 bg-white px-6 py-8 text-center">
              <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-pink-100 bg-pink-50/70 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#FF1E56]">
                High Demand
              </span>
              <h4 className="max-w-xs text-base font-black text-zinc-900">
                Studio servers are busy right now
              </h4>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-zinc-600">
                Please wait a few seconds and click Generate again — your next 3D render is ready in a moment.
              </p>
            </div>
          )}

          <span className="absolute left-3 top-3 rounded-full bg-white text-zinc-900/95 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
            {message.engineLabel ?? preset.name}
          </span>
        </div>
        <div className="p-3.5">
          <p className="text-xs font-medium text-zinc-700">{message.content}</p>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {message.videoUrl ? (
              <>
                <button
                  type="button"
                  onClick={handleDownload}
                  className="flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-600"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Video
                </button>
                <span className="text-[11px] font-medium text-emerald-600">
                  {message.saveState === 'saving'
                    ? 'Rendering...'
                    : message.saveState === 'failed'
                      ? 'Failed'
                      : 'Ready & Saved'}
                </span>
              </>
            ) : message.imageUrl && imageStatus === 'ready' ? (
              <>
                <button
                  type="button"
                  onClick={handleDownloadImage}
                  className="flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-red-600"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download HD Image
                </button>
                {!isVipForWatermark && (
                  <button
                    type="button"
                    onClick={onOpenVip}
                    className="flex items-center gap-1.5 rounded-lg border border-pink-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#FF1E56] transition-colors hover:bg-pink-50"
                  >
                    Remove Watermark
                  </button>
                )}
              
              </>
            ) : (
              <span className="text-[11px] font-medium text-emerald-600">
                {message.saveState === 'saving' ? 'Rendering...' : ''}
              </span>
            )}
          </div>
          <StudioRetouchPanel value={retouch} onChange={setRetouch} />
          {message.videoUrl && (
  <p className="mt-1.5 text-[11px] font-medium text-ink-400">
    Preview filter only — downloaded videos keep original colors.
  </p>
)}

        </div>
      </div>
    </li>
  );
}

function drawFaithleWatermark(ctx: CanvasRenderingContext2D, width: number, height: number) {
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.lineWidth = Math.max(2, Math.round(width * 0.004));
  const fontSize = Math.max(26, Math.round(width * 0.055));
  ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.translate(width / 2, height / 2);
  ctx.rotate((-24 * Math.PI) / 180);

  const stepX = fontSize * 6.5;
  const stepY = fontSize * 3.4;
  for (let y = -height; y <= height; y += stepY) {
    for (let x = -width; x <= width; x += stepX) {
      ctx.strokeText('FAITHLE3D', x, y);
      ctx.fillText('FAITHLE3D', x, y);
    }
  }
  ctx.restore();
}


function RenderProgress({ progress, label }: { progress: number; label: string }) {
  return (
    <li className="flex items-start gap-3 animate-fade-up">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-pink-500">
        <Sparkles className="h-4 w-4 animate-pulse" />
      </div>
      <div className="w-full max-w-sm rounded-2xl rounded-tl-md border border-pink-100 bg-pink-50/40 p-3.5">
        <div className="flex items-center justify-between text-xs font-semibold text-ink-800">
          <span>{label}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-pink-100">
          <div
            className="h-full rounded-full bg-[#ff1e56] transition-all duration-300"
            style={{ width: Math.min(100, Math.max(8, progress)) + '%' }}
          />
        </div>
      </div>
    </li>
  );
}

function TypingIndicator() {
  return (
    <li className="flex items-start gap-3 animate-fade-up">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-pink-500">
        <Bot className="h-4 w-4" />
      </div>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border bg-ink-50 bg-white text-zinc-900/5 px-4 py-3">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-400 [animation-delay:-0.3s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-400 [animation-delay:-0.15s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-ink-400" />
      </div>
    </li>
  );
}
