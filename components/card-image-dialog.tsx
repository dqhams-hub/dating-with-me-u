'use client';

/* oxlint-disable next/no-img-element -- A native image is required for mobile long-press saving of this generated PNG. */

import { useEffect, useRef, useState } from 'react';
import { Download, LoaderCircle, Share2, X } from 'lucide-react';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { buildCardImage, type CardImage } from '@/lib/download-card';
import type { DatePlan } from '@/lib/date-model';

type CardImageDialogProps = {
  plan: DatePlan;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

type ReadyImage = CardImage & { shareFile: File | null };

// A new plan or a reopened dialog gets a fresh component. Async work from the
// previous instance cannot replace the image or messages in the current one.
function CardImagePreview({ plan }: { plan: DatePlan }) {
  const [snapshot] = useState(() => ({ ...plan, signals: [...plan.signals] }));
  const [image, setImage] = useState<ReadyImage | null>(null);
  const [retry, setRetry] = useState(0);
  const [error, setError] = useState('');
  const [previewLoaded, setPreviewLoaded] = useState(false);
  const [previewError, setPreviewError] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [message, setMessage] = useState('');
  const currentRequest = useRef<{ active: boolean } | null>(null);
  const sharingRef = useRef(false);

  useEffect(() => {
    const request = { active: true };
    currentRequest.current = request;

    buildCardImage(snapshot)
      .then((result) => {
        if (!request.active) return;
        let shareFile: File | null = null;
        // Capability detection is optional: a browser without file sharing
        // still gets the full PNG for long-press saving and downloading.
        try {
          if (
            typeof File === 'function' &&
            typeof navigator.share === 'function' &&
            typeof navigator.canShare === 'function'
          ) {
            const file = new File([result.blob], result.filename, {
              type: 'image/png',
            });
            if (navigator.canShare({ files: [file] })) shareFile = file;
          }
        } catch {
          // Some browsers expose canShare but reject file capability checks.
        }
        setImage({ ...result, shareFile });
      })
      .catch(() => {
        if (request.active) setError('图片暂时没有生成成功，请再试一次。');
      });

    return () => {
      request.active = false;
    };
  }, [snapshot, retry]);

  const shareImage = () => {
    if (!image?.shareFile || sharingRef.current) return;
    const request = currentRequest.current;
    if (!request?.active) return;
    sharingRef.current = true;
    setSharing(true);
    setMessage('');

    const handleError = (reason: unknown) => {
      if (!request.active) return;
      setMessage(
        reason instanceof Error && reason.name === 'AbortError'
          ? '已取消系统操作，图片还在，可以继续长按保存。'
          : '系统保存暂时没有打开，可以长按图片保存，或下载 PNG。',
      );
    };
    const finish = () => {
      if (!request.active) return;
      sharingRef.current = false;
      setSharing(false);
    };

    try {
      // The File is prepared before this click. Calling share immediately
      // preserves the transient user activation required by mobile browsers.
      const operation = navigator.share({ files: [image.shareFile] });
      operation
        .then(() => {
          if (request.active) setMessage('系统操作已完成。');
        })
        .catch(handleError)
        .finally(finish);
    } catch (reason) {
      handleError(reason);
      finish();
    }
  };

  const retryGeneration = () => {
    setImage(null);
    setError('');
    setPreviewLoaded(false);
    setPreviewError(false);
    setMessage('');
    setRetry((value) => value + 1);
  };

  return (
    <div className="card-save-body">
      {!image && !error && (
        <output className="card-save-loading">
          <LoaderCircle className="card-save-spinner" size={24} />
          <span>正在生成高清卡片…</span>
        </output>
      )}
      {(error || previewError) && (
        <div className="card-save-error" role="alert">
          <p>{error || '图片预览没有加载出来，请重新生成一次。'}</p>
          <button
            type="button"
            className="card-save-retry"
            onClick={retryGeneration}
            disabled={sharing}
          >
            重新生成
          </button>
        </div>
      )}
      {image && (
        <>
          {!previewError && (
            <div className="card-save-preview">
              {!previewLoaded && (
                <output className="card-save-loading">
                  正在加载图片…
                </output>
              )}
              <img
                className="card-save-image"
                src={image.dataUrl}
                width={1080}
                height={1450}
                alt="高清约会卡片"
                style={{
                  WebkitTouchCallout: 'default',
                  WebkitUserSelect: 'auto',
                  userSelect: 'auto',
                }}
                onLoad={() => setPreviewLoaded(true)}
                onError={() => setPreviewError(true)}
              />
            </div>
          )}
          <p className="card-save-hint">
            长按上方图片，选择“保存图片”或“添加到照片”。
            {image.shareFile && '也可以通过系统菜单选择保存图片。'}
          </p>
          <div className="card-save-actions">
            {image.shareFile && (
              <button
                type="button"
                className="card-save-system"
                onClick={shareImage}
                disabled={sharing}
              >
                <Share2 size={18} />
                {sharing ? '等待系统操作…' : '通过系统保存'}
              </button>
            )}
            <a
              className="card-save-download"
              href={image.dataUrl}
              download={image.filename}
            >
              <Download size={18} />
              下载 PNG
            </a>
          </div>
          <p className="card-save-note">
            下载的图片通常保存在“文件”或“下载”中。
          </p>
        </>
      )}
      {message && (
        <output className="card-save-message" aria-live="polite">
          {message}
        </output>
      )}
    </div>
  );
}

export function CardImageDialog({
  plan,
  open,
  onOpenChange,
}: CardImageDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="card-save-dialog" showCloseButton={false}>
        <DialogClose className="dialog-close" aria-label="关闭卡片图片">
          <X size={20} />
        </DialogClose>
        <DialogTitle className="card-save-title">把这次心动存下来</DialogTitle>
        <DialogDescription className="card-save-description">
          留住这次见面的约定。图片生成后，长按就能保存。
        </DialogDescription>
        {open && <CardImagePreview key={JSON.stringify(plan)} plan={plan} />}
      </DialogContent>
    </Dialog>
  );
}
