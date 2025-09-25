import {
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material';

import React, { useState, useRef } from 'react';

interface TaskFormProps {
  onAdd: (title: string, priority: 'low' | 'medium' | 'high') => Promise<string | null>;
}

const TaskForm: React.FC<TaskFormProps> = ({ onAdd }) => {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!title.trim()) {
      setError('Tên công việc không được để trống!');
      inputRef.current?.focus();
      return;
    }
    if (!priority) {
      setError('Vui lòng chọn độ ưu tiên!');
      return;
    }
    const err = await onAdd(title.trim(), priority);
    if (err) {
      setError(err);
      inputRef.current?.focus();
      return;
    }
    setTitle('');
    setPriority('');
    setError(null);
    inputRef.current?.focus();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex gap-4 items-center bg-white p-4 rounded-2xl shadow-md"
    >
      <TextField
        label="Công việc mới"
        variant="outlined"
        size="small"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className="flex-1"
        inputRef={inputRef}
        autoFocus
      />
      <FormControl size="small" className="w-36">
        <InputLabel>Ưu tiên</InputLabel>
        <Select
          value={priority}
          onChange={(e) => setPriority(e.target.value as 'low' | 'medium' | 'high')}
          label="Ưu tiên"
          displayEmpty
        >
          <MenuItem value="">Chọn ưu tiên</MenuItem>
          <MenuItem value="low">Thấp</MenuItem>
          <MenuItem value="medium">Trung bình</MenuItem>
          <MenuItem value="high">Cao</MenuItem>
        </Select>
      </FormControl>
      <Button type="submit" variant="contained" color="primary">
        Thêm
      </Button>
      {error && <span className="text-red-500 ml-4 text-sm">{error}</span>}
    </form>
  );
};

export default TaskForm;
