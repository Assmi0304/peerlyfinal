import React from 'react';
import { Trash2, AlertTriangle } from 'lucide-react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { CollaborationPost } from '../../types';

export interface DeletePostDialogProps {
  isOpen: boolean;
  onClose: () => void;
  post: CollaborationPost | null;
  onConfirmDelete: (postId: string) => Promise<void>;
  isDeleting?: boolean;
}

export const DeletePostDialog: React.FC<DeletePostDialogProps> = ({
  isOpen,
  onClose,
  post,
  onConfirmDelete,
  isDeleting = false,
}) => {
  if (!post) return null;

  const handleDelete = async () => {
    await onConfirmDelete(post.id);
    onClose();
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Delete Collaboration Post"
      className="max-w-md"
    >
      <div className="space-y-4 pt-2">
        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <p className="font-semibold text-white">Are you sure you want to delete this post?</p>
            <p className="text-rose-300/80 leading-relaxed">
              &quot;{post.title}&quot; will be permanently removed from the collaboration feed and search results.
            </p>
          </div>
        </div>

        <p className="text-xs text-[#A7ADB5] leading-relaxed">
          Students who bookmarked or applied to this post will no longer see active requirements.
        </p>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#1A1F26]">
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            disabled={isDeleting}
            className="text-xs font-mono text-[#A7ADB5]"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            disabled={isDeleting}
            className="text-xs font-mono bg-rose-600 hover:bg-rose-500 text-white"
          >
            {isDeleting ? (
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Deleting...
              </span>
            ) : (
              <span className="flex items-center gap-1.5">
                <Trash2 className="w-3.5 h-3.5" /> Confirm Delete
              </span>
            )}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
