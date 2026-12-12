import React from 'react';
import { Dialog } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Avatar } from '../ui/Avatar';
import { Connection } from '../../types';

interface RemoveConnectionDialogProps {
  connection: Connection | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const RemoveConnectionDialog: React.FC<RemoveConnectionDialogProps> = ({
  connection,
  isOpen,
  onClose,
  onConfirm,
}) => {
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="Remove Connection"
      description="Are you sure you want to disconnect from this student?"
      size="sm"
      footer={
        <div className="flex items-center justify-end gap-2.5 w-full">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onConfirm}
            className="bg-rose-600 hover:bg-rose-500 text-white"
          >
            Remove Connection
          </Button>
        </div>
      }
    >
      {connection && (
        <div className="space-y-4 py-2">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-[#080A0C] border border-[#141920]">
            <Avatar
              name={connection.student?.name || 'Student'}
              seed={connection.student?.avatarSeed}
              size="md"
            />
            <div>
              <div className="font-semibold text-white text-sm">
                {connection.student?.name}
              </div>
              <div className="text-xs text-[#8E97A4] font-mono">
                {connection.student?.branch} • {connection.student?.year}
              </div>
            </div>
          </div>

          <p className="text-xs text-[#A7ADB5] leading-relaxed">
            Removing this connection will withdraw direct access to shared project activities and team invites. You can reconnect anytime through the Discover directory.
          </p>
        </div>
      )}
    </Dialog>
  );
};
