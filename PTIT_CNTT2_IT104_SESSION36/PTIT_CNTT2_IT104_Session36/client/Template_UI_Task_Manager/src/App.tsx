import FilterControls from './components/FilterControls';
import TaskForm from './components/TaskForm';
import TaskItem from './components/TaskItem';
import ModalConfirmDelete from './components/ModalConfirmDelete';
import { useState, useEffect } from 'react';
import ModalEditTask from './components/ModalEditTask';
import axios from 'axios';

interface Task {
  id: string;
  title: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
}

const App = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteTitle, setDeleteTitle] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState<string>('');
  const [editPriority, setEditPriority] = useState<'low' | 'medium' | 'high'>('low');

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        setLoading(true);
        setError(null);
        // Thay URL dưới đây bằng endpoint API thực tế của bạn
        const response = await axios.get('https://jsonplaceholder.typicode.com/todos?_limit=10');
        type ApiTask = { id: number; title: string; completed: boolean };
        const data = (response.data as ApiTask[]).map((item) => ({
          id: item.id.toString(),
          title: item.title,
          completed: item.completed,
          priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high',
        }));
        setTasks(data);
      } catch {
        setError('Lỗi khi tải danh sách công việc!');
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
        ) : (
          filteredTasks.map((task) => (
            <TaskItem
              key={task.id}
              {...task}
              onToggle={handleToggle}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          ))
        )}
      </div>
      <ModalConfirmDelete
        open={!!deleteId}
        onClose={() => { setDeleteId(null); setDeleteTitle(null); }}
        onConfirm={handleConfirmDelete}
        taskTitle={deleteTitle || ''}
      />
      <ModalEditTask
        open={!!editId}
        onClose={() => setEditId(null)}
        onUpdate={handleUpdate}
        initialTitle={editTitle}
        initialPriority={editPriority}
        taskTitles={tasks.map(t => t.title)}
      />
      // Kiểm tra trùng tên qua API (tránh lỗi khi tasks chưa đồng bộ)
      const checkRes = await axios.get('http://localhost:3001/tasks?title=' + encodeURIComponent(title.trim()));
      type TaskApi = { title: string };
      if (Array.isArray(checkRes.data) && (checkRes.data as TaskApi[]).some((t) => t.title.trim().toLowerCase() === title.trim().toLowerCase())) {
        return 'Tên công việc đã tồn tại!';
      }
      await axios.post('http://localhost:3001/tasks', {
        title: title.trim(),
        completed: false,
        priority
      });
      // Lấy lại danh sách mới nhất
      const res = await axios.get('http://localhost:3001/tasks');
      setTasks(res.data);
      return null;
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 400) {
        return 'Dữ liệu gửi lên không hợp lệ!';
      }
      return 'Có lỗi khi thêm công việc!';
    }
  };

  const handleToggle = (id: string) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  // Mở modal sửa
  const handleEdit = (id: string) => {
    const task = tasks.find(t => t.id === id);
    if (task) {
      setEditId(id);
      setEditTitle(task.title);
      setEditPriority(task.priority);
    }
  };

  // Xác nhận cập nhật
  const handleUpdate = async (title: string, priority: 'low' | 'medium' | 'high'): Promise<string | null> => {
    if (!editId) return 'Không tìm thấy công việc!';
    // Validate trùng tên (không tính chính nó)
    const otherTitles = tasks.filter(t => t.id !== editId).map(t => t.title);
    if (!title.trim()) return 'Tên công việc không được để trống!';
    if (!priority) return 'Vui lòng chọn độ ưu tiên!';
    if (otherTitles.map(t => t.trim().toLowerCase()).includes(title.trim().toLowerCase())) {
      return 'Tên công việc đã tồn tại!';
    }
    try {
      await axios.patch(`http://localhost:3001/tasks/${editId}`, {
        title: title.trim(),
        priority
      });
      // Lấy lại danh sách mới nhất
      const res = await axios.get('http://localhost:3001/tasks');
      setTasks(res.data);
      setEditId(null);
      return null;
    } catch {
      return 'Có lỗi khi cập nhật!';
    }
  };

  // Mở modal xác nhận xóa
  const handleDelete = (id: string) => {
    const task = tasks.find(t => t.id === id);
    setDeleteId(id);
    setDeleteTitle(task ? task.title : '');
  };

  // Xác nhận xóa
  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await axios.delete(`http://localhost:3001/tasks/${deleteId}`);
      // Lấy lại danh sách mới nhất
      const res = await axios.get('http://localhost:3001/tasks');
      setTasks(res.data);
    } catch {
      // Có thể show toast lỗi nếu muốn
    } finally {
      return (
        <>
          <div className="max-w-2xl mx-auto p-6 bg-gray-100 min-h-screen">
            <h1 className="text-2xl font-bold mb-6 text-center">📝 Task Manager</h1>
            <TaskForm onAdd={handleAdd} />
            <FilterControls
              status={filters.status}
              priority={filters.priority}
              search={filters.search}
              onStatusChange={(status) => setFilters({ ...filters, status })}
              onPriorityChange={(priority) => setFilters({ ...filters, priority })}
              onSearchChange={(search) => setFilters({ ...filters, search })}
            />
            <div>
              {loading && (
                <div className="text-center py-6 text-gray-500 animate-pulse">Đang tải danh sách công việc...</div>
              )}
              {!loading && error && (
                <div className="text-center py-6 text-red-500">{error}</div>
              )}
              {!loading && !error && filteredTasks.length === 0 && (
                <div className="text-center py-6 text-gray-400">Không có công việc nào.</div>
              )}
              {!loading && !error && filteredTasks.length > 0 && (
                <>
                  {filteredTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      {...task}
                      onToggle={handleToggle}
                      onDelete={handleDelete}
                      onEdit={handleEdit}
                    />
                  ))}
                </>
              )}
            </div>
          </div>
          <ModalConfirmDelete
            open={!!deleteId}
            onClose={() => { setDeleteId(null); setDeleteTitle(null); }}
            onConfirm={handleConfirmDelete}
            taskTitle={deleteTitle || ''}
          />
          <ModalEditTask
            open={!!editId}
            onClose={() => setEditId(null)}
            onUpdate={handleUpdate}
            initialTitle={editTitle}
            initialPriority={editPriority}
            taskTitles={tasks.map(t => t.title)}
          />
        </>
      );
          ))
        <ModalEditTask
          open={!!editId}
          onClose={() => setEditId(null)}
          onUpdate={handleUpdate}
          initialTitle={editTitle}
          initialPriority={editPriority}
          taskTitles={tasks.map(t => t.title)}
        />
        )}
        <ModalConfirmDelete
          open={!!deleteId}
          onClose={() => { setDeleteId(null); setDeleteTitle(null); }}
          onConfirm={handleConfirmDelete}
          taskTitle={deleteTitle || ''}
        />
      </div>
    </div>
  );
};

export default App;
