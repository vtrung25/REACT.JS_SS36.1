import React, { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, FormControl, InputLabel, Select, MenuItem } from '@mui/material';

interface ModalEditTaskProps {
  open: boolean;
  onClose: () => void;
  onUpdate: (title: string, priority: 'low' | 'medium' | 'high') => Promise<string | null>;
  initialTitle: string;
  initialPriority: 'low' | 'medium' | 'high';
  taskTitles: string[];
}

const ModalEditTask: React.FC<ModalEditTaskProps> = ({ open, onClose, onUpdate, initialTitle, initialPriority, taskTitles }) => {
  const [title, setTitle] = useState(initialTitle);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(initialPriority);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    setTitle(initialTitle);
    setPriority(initialPriority);
    setError(null);
  }, [open, initialTitle, initialPriority]);

  const handleUpdate = async () => {
    if (!title.trim()) {
      setError('Tên công việc không được để trống!');
      return;
    }
    if (!priority) {
      setError('Vui lòng chọn độ ưu tiên!');
      return;
    }
    if (taskTitles.map(t => t.trim().toLowerCase()).includes(title.trim().toLowerCase()) && title.trim().toLowerCase() !== initialTitle.trim().toLowerCase()) {
      setError('Tên công việc đã tồn tại!');
      return;
    }
    const err = await onUpdate(title.trim(), priority);
    if (err) {
      setError(err);
      return;
    }
    setError(null);
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Cập nhật công việc</DialogTitle>
      <DialogContent>
        <TextField
          label="Tên công việc"
          value={title}
          onChange={e => setTitle(e.target.value)}
          fullWidth
          margin="normal"
        />
        <FormControl fullWidth margin="normal">
          <InputLabel>Ưu tiên</InputLabel>
          <Select
            value={priority}
            onChange={e => setPriority(e.target.value as 'low' | 'medium' | 'high')}
            label="Ưu tiên"
          >
            <MenuItem value="low">Thấp</MenuItem>
            <MenuItem value="medium">Trung bình</MenuItem>
            <MenuItem value="high">Cao</MenuItem>
          </Select>
        </FormControl>
        {error && <div className="text-red-500 text-sm mt-2">{error}</div>}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary" variant="outlined">Hủy</Button>
        <Button onClick={handleUpdate} color="success" variant="contained">Cập nhật</Button>
      </DialogActions>
    </Dialog>
  );
};

export default ModalEditTask;
