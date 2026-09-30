import { useEffect, useRef, useState, type ComponentType } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clapperboard,
  Clock3,
  Download,
  Footprints,
  Heart,
  MessagesSquare,
  Send,
  Sparkles,
  Star,
  Utensils,
  X,
} from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';
import { CardImageDialog } from '@/components/card-image-dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  decodePlan,
  describePlan,
  emptyPlan,
  encodePlan,
  FOODS,
  formatDate,
  localDate,
  planError,
  scheduleError,
  setVibe,
  SIGNALS,
  TIMES,
  VIBES,
  type DatePlan,
} from '@/lib/date-model';

type Step =
  | 'welcome'
  | 'promise'
  | 'datetime'
  | 'signals'
  | 'vibe'
  | 'food'
  | 'result';
const icons: Record<string, ComponentType<{ size?: number }>> = {
  Footprints,
  Utensils,
  Clapperboard,
  MessagesSquare,
  Heart,
  Sparkles,
};
const iconForSignal = [
  Clock3,
  CalendarDays,
  CalendarDays,
  Heart,
  Sparkles,
  Sparkles,
  Utensils,
  Star,
];
const NO_LABELS = [
  '不要 no no no',
  '再想想嘛 🥺',
  '不要 / no',
  '不要啊 🙈',
  '点不到吧 😏',
];

function Mascot() {
  return (
    <div className="mascot-wrap">
      <img
        className="mascot"
        src="/seal-heart.png"
        alt="抱着爱心，害羞的小海豹"
        width="182"
        height="182"
      />
    </div>
  );
}
function Hearts() {
  return (
    <div className="date-hearts" aria-label="五颗爱心，中间最大">
      {[12, 17, 23, 17, 12].map((size, i) => (
        <Heart key={i} size={size} fill="currentColor" />
      ))}
    </div>
  );
}
function DateCard({ plan }: { plan: DatePlan }) {
  const [date, weekday] = formatDate(plan.date).split(' · ');
  const menu = plan.vibe === '吃点好吃的' ? plan.food : plan.vibe;
  return (
    <>
      <article className="date-ticket" aria-label="约会卡片">
        <dl className="ticket-details">
          <div className="ticket-date-box">
            <dt>DATE</dt>
            <dd>
              {date}
              <small className="ticket-weekday">{weekday}</small>
            </dd>
          </div>
          <div className="ticket-time-box">
            <dt>TIME</dt>
            <dd>{plan.time}</dd>
          </div>
          <div className="ticket-menu-box">
            <dt>MENU</dt>
            <dd>{menu}</dd>
          </div>
        </dl>
        <div className="ticket-hint-section">
          <span className="ticket-hint-label">小暗示</span>
          <div className="ticket-hints">
            {plan.signals.map((signal) => (
              <span key={signal}>{signal}</span>
            ))}
          </div>
        </div>
      </article>
    </>
  );
}

export default function Home() {
  const [step, setStep] = useState<Step>('welcome');
  const [plan, setPlan] = useState<DatePlan>(emptyPlan);
  const [review, setReview] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [manual, setManual] = useState('');
  const [busy, setBusy] = useState(false);
  const [noCount, setNoCount] = useState(0);
  const noLabel =
    NO_LABELS[noCount === 0 ? 0 : 1 + ((noCount - 1) % (NO_LABELS.length - 1))];
  const [noPosition, setNoPosition] = useState<{
    left: number;
    top: number;
    rotate: string;
  } | null>(null);
  const arena = useRef<HTMLDivElement>(null);
  const yesButton = useRef<HTMLButtonElement>(null);
  const noButton = useRef<HTMLButtonElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const lastDodge = useRef(0);
  const dodgeSize = useRef<number[] | null>(null);
  const previousStep = useRef<Step>('welcome');
  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#date=')) {
      const saved = decodePlan(hash.slice(6));
      if (saved) {
        setPlan(saved);
        setStep('result');
      } else {
        setNotice('这张卡片的链接不完整，重新约一次也很浪漫。');
      }
    }
  }, []);
  useEffect(() => {
    if (previousStep.current !== step) {
      heading.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: 'instant' });
      previousStep.current = step;
    }
  }, [step]);
  useEffect(() => {
    if (step !== 'welcome' || !arena.current || !noButton.current) return;
    const area = arena.current;
    const button = noButton.current;
    const resetDodgeOnResize = () => {
      const size = [
        area.clientWidth,
        area.clientHeight,
        button.offsetWidth,
        button.offsetHeight,
      ];
      const previous = dodgeSize.current;
      dodgeSize.current = size;
      if (previous && size.some((value, index) => value !== previous[index])) {
        // Return to responsive CSS placement without advancing the playful copy.
        setNoPosition(null);
      }
    };
    resetDodgeOnResize();
    const observer = new ResizeObserver(resetDodgeOnResize);
    observer.observe(area);
    observer.observe(button);
    const resetForViewport = () => setNoPosition(null);
    window.addEventListener('resize', resetForViewport);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resetForViewport);
    };
  }, [step]);
  const go = (next: Step) => {
    setError('');
    setNotice('');
    setStep(next);
  };
  const update = <K extends keyof DatePlan>(key: K, value: DatePlan[K]) => {
    setPlan((p) => ({ ...p, [key]: value }));
    setError('');
  };
  const back = () => {
    const prev: Record<Step, Step> = {
      welcome: 'welcome',
      promise: 'welcome',
      datetime: 'promise',
      signals: 'datetime',
      vibe: 'signals',
      food: 'vibe',
      result: plan.vibe === '吃点好吃的' ? 'food' : 'vibe',
    };
    setReview(false);
    go(prev[step]);
  };
  const dodge = (pointer?: { clientX: number; clientY: number }) => {
    if (!arena.current || !noButton.current || !yesButton.current) return;
    const now = Date.now();
    // Let each line be seen before another nearby pointer event moves the button.
    if (now - lastDodge.current < 450) return;
    const card = arena.current.closest('.glass-card');
    if (!card) return;
    const box = arena.current.getBoundingClientRect(),
      frame = card.getBoundingClientRect(),
      no = noButton.current.getBoundingClientRect(),
      yes = yesButton.current.getBoundingClientRect();
    const caption = card.querySelector('.mascot-note')?.getBoundingClientRect();
    const width = noButton.current.offsetWidth;
    const height = noButton.current.offsetHeight;
    const homeX = box.left + arena.current.clientWidth - width / 2;
    const homeY = box.top + height / 2;
    const candidates: {
      left: number;
      top: number;
      rotate: string;
    }[] = [];

    // Always anchor the playful movement to its original place, never the
    // previous landing point, so repeated attempts cannot drift across the page.
    for (let i = 0; i < 80; i++) {
      const angle = -5 + Math.random() * 10;
      const radians = (angle * Math.PI) / 180;
      const halfWidth =
        (width * Math.cos(radians) + height * Math.abs(Math.sin(radians))) / 2;
      const halfHeight =
        (height * Math.cos(radians) + width * Math.abs(Math.sin(radians))) / 2;
      const cx = homeX - 30 + Math.random() * 54;
      const cy = homeY - 42 + Math.random() * 96;
      const dx = cx - (no.left + no.width / 2);
      const dy = cy - (no.top + no.height / 2);
      if (
        Math.abs(dx) < 2 ||
        Math.abs(dy) < 10 ||
        Math.hypot(dx, dy) < 28 ||
        Math.hypot(dx, dy) > 76
      )
        continue;
      const left = cx - halfWidth,
        right = cx + halfWidth,
        top = cy - halfHeight,
        bottom = cy + halfHeight;
      if (
        left < Math.max(10, frame.left + 10) ||
        right > Math.min(window.innerWidth - 10, frame.right - 10) ||
        top < Math.max(10, frame.top + 10) ||
        bottom > Math.min(window.innerHeight - 10, frame.bottom - 10)
      )
        continue;
      if (
        left < yes.right + 12 &&
        right > yes.left - 12 &&
        top < yes.bottom + 12 &&
        bottom > yes.top - 12
      )
        continue;
      if (
        caption &&
        left < caption.right + 6 &&
        right > caption.left - 6 &&
        top < caption.bottom + 6 &&
        bottom > caption.top - 6
      )
        continue;
      if (
        pointer &&
        pointer.clientX > left - 6 &&
        pointer.clientX < right + 6 &&
        pointer.clientY > top - 6 &&
        pointer.clientY < bottom + 6
      )
        continue;
      candidates.push({
        left: cx - width / 2 - box.left,
        top: cy - height / 2 - box.top,
        rotate: `${angle.toFixed(1)}deg`,
      });
    }
    if (!candidates.length) return;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    lastDodge.current = now;
    setNoPosition({
      left: chosen.left,
      top: chosen.top,
      rotate: chosen.rotate,
    });
    setNoCount((c) => c + 1);
  };
  const showResult = () => {
    const message = planError(plan);
    if (message) {
      setError(message);
      return;
    }
    go('result');
    setReview(true);
  };
  const shareText = () =>
    `${describePlan(plan)}\n\n${window.location.origin}${window.location.pathname}#date=${encodePlan(plan)}`;
  const copy = async () => {
    const text = shareText();
    try {
      await navigator.clipboard.writeText(text);
      setManual('');
      setNotice('卡片和链接已复制，粘贴给 TA 就好。');
    } catch {
      setManual(text);
      setNotice('自动复制没有成功，长按下方文字复制给 TA 吧。');
    }
  };
  const share = async () => {
    if (busy) return;
    setBusy(true);
    setReview(false);
    setManual('');
    const text = shareText();
    try {
      if (typeof navigator.share === 'function') {
        await navigator.share({ title: '和你的见面约定 ♡', text });
        setNotice('分享操作已完成。期待你们的见面。');
      } else {
        await copy();
      }
    } catch (e) {
      if (e instanceof Error && e.name === 'AbortError')
        setNotice('约会卡片已生成，暂未发送。想好了再分享。');
      else {
        await copy();
      }
    } finally {
      setBusy(false);
    }
  };
  const welcome = step === 'welcome' || step === 'promise';
  return (
    <div className={`site-shell step-${step}`}>
      <main
        className="stage"
        onPointerMove={(e) => {
          if (
            step !== 'welcome' ||
            e.pointerType === 'touch' ||
            !noButton.current
          )
            return;
          const b = noButton.current.getBoundingClientRect();
          if (
            e.clientX > b.left - 6 &&
            e.clientX < b.right + 6 &&
            e.clientY > b.top - 6 &&
            e.clientY < b.bottom + 6
          )
            dodge(e);
        }}
      >
        <section
          className={`glass-card ${welcome ? 'welcome-card' : 'flow-card'}`}
          aria-label="见面邀请"
        >
          {!welcome && step !== 'result' && (
            <button
              className="back-button"
              onClick={back}
              aria-label="返回上一步"
            >
              <ArrowLeft size={17} />
            </button>
          )}
          <div className="step-content" key={step}>
            {step === 'welcome' ? (
              <>
                <Mascot />
                <h1 className="welcome-heading" ref={heading} tabIndex={-1}>
                  可以和我一起约会吗？
                  <span className="welcome-emojis" aria-hidden="true">
                    🥺 🫶
                  </span>
                </h1>
                <p className="mascot-note">装作不在意，其实很期待</p>
                <div className="dodge-arena" ref={arena}>
                  <button
                    className="primary yes-button"
                    ref={yesButton}
                    onClick={() => go('promise')}
                  >
                    愿意
                    <Heart size={17} />
                  </button>
                  <button
                    className="secondary no-button"
                    ref={noButton}
                    style={noPosition || undefined}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      dodge(e);
                    }}
                    onClick={(e) => {
                      e.preventDefault();
                      // Pointer taps already dodge on pointerdown; keep keyboard activation.
                      if (e.detail === 0) dodge();
                    }}
                    aria-label={noLabel}
                  >
                    {noLabel}
                  </button>
                </div>
              </>
            ) : step === 'promise' ? (
              <div className="promise-panel">
                <Mascot />
                <h1 className="promise-heading" ref={heading} tabIndex={-1}>
                  等一下，
                  <br />
                  你真的点了吗？
                  <br />
                  你真的愿意吗？
                  <span className="promise-emotion">😭？？</span>
                </h1>
                <p className="promise-subtitle">我都已经准备好你点不要了</p>
                <button
                  className="primary promise-continue"
                  onClick={() => go('datetime')}
                >
                  好啦好啦
                  <ArrowRight size={18} />
                </button>
              </div>
            ) : step === 'datetime' ? (
              <>
                <h1 ref={heading} tabIndex={-1}>
                  所以什么时候能见到你？
                </h1>
                <div className="date-inputs">
                  <label className="field">
                    <span>
                      <CalendarDays size={17} />
                      见面日期
                    </span>
                    <input
                      type="date"
                      value={plan.date}
                      min={localDate()}
                      max="2100-12-31"
                      onChange={(e) => update('date', e.target.value)}
                      required
                      aria-label="见面日期"
                    />
                  </label>
                  <div className="field">
                    <label id="time-label">
                      <Clock3 size={17} />
                      见面时间
                    </label>
                    <Select
                      value={plan.time || null}
                      onValueChange={(v) => update('time', v || '')}
                    >
                      <SelectTrigger
                        className="time-trigger"
                        aria-labelledby="time-label"
                      >
                        <SelectValue placeholder="选个时间" />
                      </SelectTrigger>
                      <SelectContent
                        className="time-options"
                        alignItemWithTrigger={false}
                      >
                        {TIMES.map((t) => (
                          <SelectItem key={t} value={t}>
                            {t}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <p className="field-hint">
                  <Clock3 size={14} />
                  中午 12:00 到晚上 20:00，都等你
                </p>
                <button
                  className="primary wide-button"
                  disabled={!plan.date || !plan.time}
                  onClick={() => {
                    const message = scheduleError(plan);
                    if (message) setError(message);
                    else go('signals');
                  }}
                >
                  确定时间
                  <ArrowRight size={18} />
                </button>
              </>
            ) : step === 'signals' ? (
              <>
                <h1 ref={heading} tabIndex={-1}>
                  可以多选
                </h1>
                <div className="signal-grid">
                  {SIGNALS.map((s, i) => {
                    const Icon = iconForSignal[i];
                    const checked = plan.signals.includes(s);
                    return (
                      <label
                        className={`signal-option ${checked ? 'selected' : ''}`}
                        key={s}
                      >
                        <Icon size={20} />
                        <span className="signal-option-label">{s}</span>
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(checked) => {
                            setPlan((previous) => ({
                              ...previous,
                              signals: checked
                                ? previous.signals.includes(s)
                                  ? previous.signals
                                  : [...previous.signals, s]
                                : previous.signals.filter(
                                    (value) => value !== s,
                                  ),
                            }));
                            setError('');
                          }}
                          aria-label={s}
                        />
                      </label>
                    );
                  })}
                </div>
                <p className="schedule-reminder">
                  <span className="schedule-prefix">见面时间仍是 </span>
                  <span className="schedule-inline">
                    {formatDate(plan.date)} {plan.time}
                  </span>
                </p>
                <button
                  className="primary signal-continue"
                  disabled={!plan.signals.length}
                  onClick={() => go('vibe')}
                >
                  暗示给你了
                  <ArrowRight size={18} />
                </button>
              </>
            ) : step === 'vibe' ? (
              <>
                <h1 ref={heading} tabIndex={-1}>
                  今天想怎么见面？
                </h1>
                <RadioGroup
                  className="vibe-grid"
                  value={plan.vibe}
                  onValueChange={(v) => {
                    setPlan((p) => setVibe(p, String(v)));
                  }}
                  aria-label="见面氛围"
                >
                  {VIBES.map((v) => {
                    const Icon = icons[v.icon];
                    return (
                      <label
                        className={`vibe-option ${plan.vibe === v.name ? 'selected' : ''}`}
                        key={v.name}
                      >
                        <div className="vibe-icon">
                          <Icon size={23} />
                        </div>
                        <span className="option-title">{v.name}</span>
                        <RadioGroupItem value={v.name} aria-label={v.name} />
                      </label>
                    );
                  })}
                </RadioGroup>
                <button
                  className="primary wide-button"
                  disabled={!plan.vibe}
                  onClick={() =>
                    plan.vibe === '吃点好吃的' ? go('food') : showResult()
                  }
                >
                  {plan.vibe === '吃点好吃的' ? '再选点好吃的' : '就这样见面吧'}
                  <ArrowRight size={18} />
                </button>
              </>
            ) : step === 'food' ? (
              <>
                <h1 ref={heading} tabIndex={-1}>
                  我们吃点什么？
                </h1>
                <RadioGroup
                  className="food-grid"
                  value={plan.food}
                  onValueChange={(v) => update('food', String(v))}
                  aria-label="想吃什么"
                >
                  {FOODS.map((f) => (
                    <label
                      key={f.name}
                      className={`food-option ${plan.food === f.name ? 'selected' : ''}`}
                    >
                      <span className="food-emoji" aria-hidden="true">
                        {f.icon}
                      </span>
                      <span>{f.name}</span>
                      <RadioGroupItem value={f.name} aria-label={f.name} />
                    </label>
                  ))}
                </RadioGroup>
                <button
                  className="primary wide-button"
                  disabled={!plan.food}
                  onClick={showResult}
                >
                  就吃这个
                  <ArrowRight size={18} />
                </button>
              </>
            ) : (
              <>
                <h1 ref={heading} tabIndex={-1} className="result-heading">
                  <span className="result-heading-part">😊真开心！～</span>
                  <wbr />
                  <span className="result-heading-part">你没有拒绝</span>
                </h1>
                <p className="result-subtitle">我会准时来接你</p>
                <DateCard plan={plan} />
                <div className="result-actions">
                  <button className="primary" onClick={share} disabled={busy}>
                    <Send size={17} />
                    {busy ? '正在分享…' : '分享给 TA'}
                  </button>
                  <button
                    className="secondary"
                    onClick={() => setSaveOpen(true)}
                  >
                    <Download size={17} />
                    保存卡片
                  </button>
                </div>
                <Hearts />
              </>
            )}
            {error && (
              <p className="message error" role="alert">
                {error}
              </p>
            )}
            {notice && (
              <p className="message" role="status">
                {notice}
              </p>
            )}
            {manual && (
              <textarea
                className="manual-copy"
                aria-label="手动复制约会卡片"
                readOnly
                value={manual}
                onFocus={(e) => e.currentTarget.select()}
              />
            )}
          </div>
        </section>
      </main>
      <footer>made for a little more us</footer>
      <Dialog open={review} onOpenChange={setReview}>
        <DialogContent className="review-dialog" showCloseButton={false}>
          <DialogClose className="dialog-close" aria-label="关闭选择清单">
            <X size={20} />
          </DialogClose>
          <DialogTitle className="review-title">小约定</DialogTitle>
          <div className="review-description">
            <h3 className="review-heading">
              <span className="result-heading-part">😊真开心！～</span>
              <wbr />
              <span className="result-heading-part">你没有拒绝</span>
            </h3>
            <DialogDescription className="review-subtitle">
              我会准时来接你
            </DialogDescription>
          </div>
          <DateCard plan={plan} />
          <div className="review-actions">
            <button className="primary" onClick={share} disabled={busy}>
              <Send size={15} />
              确认并分享
            </button>
            <button
              className="secondary"
              onClick={() => {
                setReview(false);
                setSaveOpen(true);
              }}
            >
              <Download size={15} />
              保存图片
            </button>
          </div>
          <Hearts />
        </DialogContent>
      </Dialog>
      <CardImageDialog plan={plan} open={saveOpen} onOpenChange={setSaveOpen} />
    </div>
  );
}
