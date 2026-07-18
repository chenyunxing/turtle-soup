import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Soup, Difficulty } from '../../shared/types';
import { useSoups, createSoup, updateSoup, deleteSoup, reorderSoups, getDifficultyLabel, importSoups as importSoupsApi, changePassword } from '../hooks/useSoups';
import { Plus, Edit, Trash2, ArrowUp, ArrowDown, LogOut, Save, X, RefreshCw, Upload, FileText, Home, Key, Eye, CheckSquare, Square, Trash } from 'lucide-react';

const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
const difficultyLabels: Record<Difficulty, string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难',
};

interface EditForm {
  id?: number;
  title: string;
  soupFace: string;
  answer: string;
  difficulty: Difficulty;
  type: string;
  coverImage: string;
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { soups, loading, refetch } = useSoups();
  const [showModal, setShowModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState<EditForm>({
    title: '',
    soupFace: '',
    answer: '',
    difficulty: 'medium',
    type: '',
    coverImage: '',
  });
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [importText, setImportText] = useState('');
  interface ImportResultDetail {
    title: string;
    reason: string;
  }
  const [importResult, setImportResult] = useState<{ 
    success: number; 
    failed: number; 
    skipped?: number; 
    message: string;
    successList?: string[];
    failedList?: ImportResultDetail[];
    skippedList?: ImportResultDetail[];
  } | null>(null);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [importLoading, setImportLoading] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const [jumpPage, setJumpPage] = useState('');
  const paginatedSoups = soups.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  const totalPages = Math.ceil(soups.length / pageSize);

  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin');
  };

  const handleAdd = () => {
    setIsEditing(false);
    setForm({
      title: '',
      soupFace: '',
      answer: '',
      difficulty: 'medium',
      type: '',
      coverImage: '',
    });
    setShowModal(true);
  };

  const handleEdit = (soup: Soup) => {
    setIsEditing(true);
    setForm({
      id: soup.id,
      title: soup.title,
      soupFace: soup.soupFace,
      answer: soup.answer,
      difficulty: soup.difficulty,
      type: soup.type,
      coverImage: soup.coverImage,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (isEditing && form.id) {
        await updateSoup(form.id, form);
      } else {
        const response = await createSoup(form);
        if (!response.ok) {
          const data = await response.json();
          throw new Error(data.message || '保存失败');
        }
      }
      setShowModal(false);
      refetch();
    } catch (error) {
      alert(error instanceof Error ? error.message : '保存失败');
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('确定要删除这个海龟汤吗？')) return;
    try {
      await deleteSoup(id);
      refetch();
    } catch (error) {
      alert('删除失败');
    }
  };

  const toggleSelect = (id: number) => {
    const newSelected = new Set(selectedIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedIds(newSelected);
  };

  const toggleSelectAll = () => {
    const currentPageSoups = soups.slice((currentPage - 1) * pageSize, currentPage * pageSize);
    if (currentPageSoups.every(soup => selectedIds.has(soup.id))) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(currentPageSoups.map(soup => soup.id)));
    }
  };

  const handleBatchDelete = async () => {
    if (selectedIds.size === 0) return;
    if (!confirm(`确定要删除选中的 ${selectedIds.size} 个海龟汤吗？`)) return;
    try {
      for (const id of selectedIds) {
        await deleteSoup(id);
      }
      setSelectedIds(new Set());
      refetch();
    } catch (error) {
      alert('批量删除失败');
    }
  };

  const handleJumpPage = () => {
    const page = parseInt(jumpPage);
    if (!isNaN(page) && page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      setJumpPage('');
    }
  };

  const handleJumpPageKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleJumpPage();
    }
  };

  const handleChangePassword = async () => {
    setPasswordError('');
    setPasswordSuccess('');

    if (!passwordForm.currentPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
      setPasswordError('请填写所有字段');
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('两次输入的新密码不一致');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('新密码长度至少为6位');
      return;
    }

    try {
      const response = await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      const data = await response.json();

      if (data.success) {
        setPasswordSuccess(data.message);
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });
        localStorage.removeItem('adminToken');
        setTimeout(() => {
          navigate('/admin');
        }, 2000);
      } else {
        setPasswordError(data.message);
      }
    } catch (error) {
      setPasswordError('修改密码失败');
    }
  };

  const parseImportText = (text: string) => {
    const soups = [];
    const blocks = text.split(/={3,}/);
    
    for (const block of blocks) {
      const soupData: { title: string; difficulty: Difficulty; type: string; soupFace: string; answer: string } = {
        title: '',
        difficulty: 'medium',
        type: '',
        soupFace: '',
        answer: '',
      };

      const trimmedBlock = block.trim();
      if (!trimmedBlock) continue;

      const lines = trimmedBlock.split('\n');
      const isSingleLine = lines.length === 1;

      if (isSingleLine) {
        const line = trimmedBlock;

        const titleMatch = line.match(/(?:标题|title):\s*([^。！？，；:\s]+(?:\s+[^。！？，；:\s]+)*?)\s*(?=难度|类型|汤面|汤底|$)/i);
        if (titleMatch) {
          soupData.title = titleMatch[1].trim();
        }

        const difficultyMatch = line.match(/(?:难度|difficulty):\s*([^。！？，；:\s]+)/i);
        if (difficultyMatch) {
          const diff = difficultyMatch[1].trim();
          if (diff.includes('简') || diff === 'easy') soupData.difficulty = 'easy';
          else if (diff.includes('中') || diff === 'medium') soupData.difficulty = 'medium';
          else if (diff.includes('困') || diff === 'hard') soupData.difficulty = 'hard';
        }

        const typeMatch = line.match(/(?:类型|type):\s*([^。！？，；:\s]+)/i);
        if (typeMatch) {
          soupData.type = typeMatch[1].trim();
        }

        const soupFaceMatch = line.match(/(?:汤面|谜面|soupFace):\s*(.+?)\s*(?=汤底|谜底|answer:|$)/i);
        if (soupFaceMatch) {
          soupData.soupFace = soupFaceMatch[1].trim();
        }

        const answerMatch = line.match(/(?:汤底|谜底|answer):\s*(.+)$/i);
        if (answerMatch) {
          soupData.answer = answerMatch[1].trim();
        }
      } else {
        let currentSection: 'soupFace' | 'answer' | null = null;

        for (const line of lines) {
          if (line.startsWith('标题:') || line.startsWith('title:')) {
            soupData.title = line.replace(/^(标题|title):\s*/i, '').trim();
            currentSection = null;
          } else if (line.startsWith('难度:') || line.startsWith('difficulty:')) {
            const diff = line.replace(/^(难度|difficulty):\s*/i, '').trim();
            if (diff.includes('简') || diff === 'easy') soupData.difficulty = 'easy';
            else if (diff.includes('中') || diff === 'medium') soupData.difficulty = 'medium';
            else if (diff.includes('困') || diff === 'hard') soupData.difficulty = 'hard';
            currentSection = null;
          } else if (line.startsWith('类型:') || line.startsWith('type:')) {
            soupData.type = line.replace(/^(类型|type):\s*/i, '').trim();
            currentSection = null;
          } else if (line.startsWith('汤面:') || line.startsWith('谜面:') || line.startsWith('soupFace:')) {
            currentSection = 'soupFace';
          } else if (line.startsWith('汤底:') || line.startsWith('谜底:') || line.startsWith('answer:')) {
            currentSection = 'answer';
          } else if (currentSection && line.trim()) {
            soupData[currentSection] += line.trim() + '\n';
          }
        }

        soupData.soupFace = soupData.soupFace.trim();
        soupData.answer = soupData.answer.trim();
      }

      if (soupData.title && soupData.soupFace && soupData.answer) {
        soups.push(soupData);
      }
    }

    return soups;
  };

  const handleImport = async () => {
    if (!importText.trim()) {
      alert('请输入要导入的内容');
      return;
    }

    const soupsData = parseImportText(importText);
    
    if (soupsData.length === 0) {
      alert('未能解析到有效的海龟汤数据，请检查格式');
      return;
    }

    setImportLoading(true);
    try {
      const response = await importSoupsApi(soupsData);
      const result = await response.json();
      setImportResult(result);
      setImportText('');
      refetch();
      setShowResultModal(true);
    } catch (error) {
      alert('导入失败');
    } finally {
      setImportLoading(false);
    }
  };

  const moveUp = async (index: number) => {
    if (index === 0) return;
    const newSoups = [...soups];
    [newSoups[index], newSoups[index - 1]] = [newSoups[index - 1], newSoups[index]];
    const ids = newSoups.map(s => s.id);
    await reorderSoups(ids);
    refetch();
  };

  const moveDown = async (index: number) => {
    if (index === soups.length - 1) return;
    const newSoups = [...soups];
    [newSoups[index], newSoups[index + 1]] = [newSoups[index + 1], newSoups[index]];
    const ids = newSoups.map(s => s.id);
    await reorderSoups(ids);
    refetch();
  };

  const handleReorder = async (fromIndex: number, toIndex: number) => {
    const newSoups = [...soups];
    const [removed] = newSoups.splice(fromIndex, 1);
    newSoups.splice(toIndex, 0, removed);
    const ids = newSoups.map(s => s.id);
    await reorderSoups(ids);
    refetch();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center">
        <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      <header className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
            >
              <Home className="w-4 h-4" />
              返回首页
            </Link>
            <h1 className="text-xl font-bold text-white">海龟汤管理后台</h1>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowPasswordModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
            >
              <Key className="w-4 h-4" />
              修改密码
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              退出
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">海龟汤列表</h2>
          <div className="flex gap-3">
            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 text-white rounded-lg transition-colors"
            >
              <Upload className="w-4 h-4" />
              批量导入
            </button>
            <button
              onClick={handleAdd}
              className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              添加海龟汤
            </button>
          </div>
        </div>

        <div className="bg-gray-800 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300 w-12">
                  <button
                    onClick={toggleSelectAll}
                    className="p-1 hover:bg-gray-600 rounded"
                  >
                    {selectedIds.size > 0 && soups.slice((currentPage - 1) * pageSize, currentPage * pageSize).every(soup => selectedIds.has(soup.id)) ? (
                      <CheckSquare className="w-4 h-4 text-blue-400" />
                    ) : (
                      <Square className="w-4 h-4 text-gray-400" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">序号</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">标题</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">难度</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">类型</th>
                <th className="px-4 py-3 text-left text-sm font-medium text-gray-300">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {paginatedSoups.map((soup, pageIndex) => {
                const globalIndex = (currentPage - 1) * pageSize + pageIndex;
                return (
                  <tr key={soup.id} className="hover:bg-gray-750">
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleSelect(soup.id)}
                        className="p-1 hover:bg-gray-600 rounded"
                      >
                        {selectedIds.has(soup.id) ? (
                          <CheckSquare className="w-4 h-4 text-blue-400" />
                        ) : (
                          <Square className="w-4 h-4 text-gray-400" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-gray-400">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => moveUp(globalIndex)}
                          disabled={globalIndex === 0}
                          className="p-1 hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed rounded"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <span>{globalIndex + 1}</span>
                        <button
                          onClick={() => moveDown(globalIndex)}
                          disabled={globalIndex === soups.length - 1}
                          className="p-1 hover:bg-gray-600 disabled:opacity-30 disabled:cursor-not-allowed rounded"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-white font-medium max-w-xs truncate">
                      {soup.title}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        soup.difficulty === 'easy' ? 'bg-green-600 text-white' :
                        soup.difficulty === 'medium' ? 'bg-amber-600 text-white' :
                        'bg-red-600 text-white'
                      }`}>
                        {getDifficultyLabel(soup.difficulty)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-400">{soup.type}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => navigate(`/soup/${soup.id}`)}
                          className="p-2 hover:bg-gray-600 text-green-400 rounded-lg transition-colors"
                          title="预览"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(soup)}
                          className="p-2 hover:bg-gray-600 text-blue-400 rounded-lg transition-colors"
                          title="编辑"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(soup.id)}
                          className="p-2 hover:bg-gray-600 text-red-400 rounded-lg transition-colors"
                          title="删除"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {soups.length === 0 && (
            <div className="text-center py-16 text-gray-500">
              暂无海龟汤，点击上方按钮添加
            </div>
          )}

          {soups.length > 0 && (
            <div className="px-4 py-4 border-t border-gray-700">
              {selectedIds.size > 0 && (
                <div className="flex items-center gap-4 mb-4">
                  <span className="text-gray-400 text-sm">
                    已选择 {selectedIds.size} 条
                  </span>
                  <button
                    onClick={handleBatchDelete}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg transition-colors"
                  >
                    <Trash className="w-4 h-4" />
                    批量删除
                  </button>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-gray-400 text-sm">
                  共 {soups.length} 条，显示 {(currentPage - 1) * pageSize + 1} - {Math.min(currentPage * pageSize, soups.length)} 条
                </span>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                    className="w-16 h-10 flex items-center justify-center bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm whitespace-nowrap flex-shrink-0"
                  >
                    首页
                  </button>
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="w-16 h-10 flex items-center justify-center bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm whitespace-nowrap flex-shrink-0"
                  >
                    上一页
                  </button>
                  
                  {totalPages <= 7 ? (
                    Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium ${
                          page === currentPage
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-700 hover:bg-gray-600'
                        }`}
                      >
                        {page}
                      </button>
                    ))
                  ) : (
                    <>
                      <button
                        onClick={() => setCurrentPage(1)}
                        className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium ${
                          currentPage === 1 ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600'
                        }`}
                      >
                        1
                      </button>
                      {currentPage > 3 && (
                        <span className="text-gray-500 text-sm px-1">...</span>
                      )}
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (currentPage <= 3) {
                          pageNum = i + 2;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        if (pageNum < 2 || pageNum > totalPages - 1) return null;
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium ${
                              pageNum === currentPage
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-700 hover:bg-gray-600'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                      {currentPage < totalPages - 2 && (
                        <span className="text-gray-500 text-sm px-1">...</span>
                      )}
                      <button
                        onClick={() => setCurrentPage(totalPages)}
                        className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium ${
                          currentPage === totalPages ? 'bg-blue-600 text-white' : 'bg-gray-700 hover:bg-gray-600'
                        }`}
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                  
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="w-16 h-10 flex items-center justify-center bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm whitespace-nowrap flex-shrink-0"
                  >
                    下一页
                  </button>
                  <button
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="w-16 h-10 flex items-center justify-center bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg text-sm whitespace-nowrap flex-shrink-0"
                  >
                    末页
                  </button>

                  <div className="flex items-center gap-2 ml-4 pl-4 border-l border-gray-600">
                    <span className="text-gray-400 text-sm">跳转至</span>
                    <input
                      type="number"
                      value={jumpPage}
                      onChange={(e) => setJumpPage(e.target.value)}
                      onKeyDown={handleJumpPageKeyDown}
                      min="1"
                      max={totalPages}
                      className="w-16 px-2 py-1 bg-gray-700 border border-gray-600 rounded-lg text-white text-sm focus:outline-none focus:border-blue-500 text-center"
                      placeholder="页码"
                    />
                    <button
                      onClick={handleJumpPage}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white text-sm rounded-lg transition-colors"
                    >
                      跳转
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto mx-4">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h3 className="text-xl font-bold text-white">
                {isEditing ? '编辑海龟汤' : '添加海龟汤'}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 hover:bg-gray-700 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">标题</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  placeholder="输入标题"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">难度</label>
                <select
                  value={form.difficulty}
                  onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                >
                  {difficulties.map(d => (
                    <option key={d} value={d}>{difficultyLabels[d]}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">类型</label>
                <input
                  type="text"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  placeholder="如：恐怖、悬疑、推理"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">封面图片URL</label>
                <input
                  type="url"
                  value={form.coverImage}
                  onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  placeholder="https://..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">汤面</label>
                <textarea
                  value={form.soupFace}
                  onChange={(e) => setForm({ ...form, soupFace: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  rows={4}
                  placeholder="输入汤面内容"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">汤底</label>
                <textarea
                  value={form.answer}
                  onChange={(e) => setForm({ ...form, answer: e.target.value })}
                  className="w-full px-4 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  rows={4}
                  placeholder="输入汤底答案"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-4 p-6 border-t border-gray-700">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors"
              >
                <Save className="w-4 h-4" />
                保存
              </button>
            </div>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto mx-4">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <FileText className="w-5 h-5" />
                批量导入海龟汤
              </h3>
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setImportResult(null);
                }}
                className="p-2 hover:bg-gray-700 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">导入格式说明</label>
                <div className="bg-gray-700/50 rounded-lg p-4 text-sm text-gray-400">
                  <p className="mb-2">每条海龟汤用 <code className="bg-gray-600 px-1 rounded">===</code> 分隔，格式如下：</p>
                  <pre className="text-gray-300 whitespace-pre-wrap">标题: 示例标题
难度: 中等
类型: 推理
汤面: 这里是汤面内容...

汤底: 这里是汤底答案...</pre>
                  <p className="mt-2">支持的关键字：标题(title)、难度(difficulty)、类型(type)、汤面(soupFace/谜面)、汤底(answer/谜底)</p>
                  <p className="mt-1">难度值：简单(easy)、中等(medium)、困难(hard)</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">导入内容</label>
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500 resize-none"
                  rows={12}
                  placeholder="请粘贴海龟汤内容..."
                />
              </div>

            </div>

            <div className="flex justify-end gap-4 p-6 border-t border-gray-700">
              <button
                onClick={() => {
                  setShowImportModal(false);
                  setImportResult(null);
                }}
                disabled={importLoading}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleImport}
                disabled={importLoading}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
              >
                {importLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    导入中...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    开始导入
                  </>
                )}
              </button>
            </div>

            {importLoading && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center rounded-xl z-10">
                <div className="flex flex-col items-center gap-4">
                  <RefreshCw className="w-12 h-12 text-green-400 animate-spin" />
                  <p className="text-white text-lg font-medium">正在导入中，请稍候...</p>
                  <p className="text-gray-400 text-sm">解析和去重检查中</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showPasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl w-full max-w-md mx-4">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Key className="w-5 h-5" />
                修改密码
              </h3>
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordError('');
                  setPasswordSuccess('');
                }}
                className="p-2 hover:bg-gray-700 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">当前密码</label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  placeholder="请输入当前密码"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">新密码</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  placeholder="请输入新密码（至少6位）"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">确认新密码</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-purple-500"
                  placeholder="请再次输入新密码"
                />
              </div>

              {passwordError && (
                <div className="p-3 bg-red-600/20 border border-red-500/50 rounded-lg text-red-400 text-sm">
                  {passwordError}
                </div>
              )}

              {passwordSuccess && (
                <div className="p-3 bg-green-600/20 border border-green-500/50 rounded-lg text-green-400 text-sm">
                  {passwordSuccess}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-4 p-6 border-t border-gray-700">
              <button
                onClick={() => {
                  setShowPasswordModal(false);
                  setPasswordError('');
                  setPasswordSuccess('');
                }}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleChangePassword}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg transition-colors"
              >
                <Key className="w-4 h-4" />
                修改密码
              </button>
            </div>
          </div>
        </div>
      )}

      {showResultModal && importResult && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl w-full max-w-2xl max-h-[80vh] overflow-y-auto mx-4">
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                {importResult.success > 0 ? (
                  <span className="text-green-400">✓</span>
                ) : (
                  <span className="text-red-400">✗</span>
                )}
                导入结果
              </h3>
              <button
                onClick={() => {
                  setShowResultModal(false);
                  setImportResult(null);
                }}
                className="p-2 hover:bg-gray-700 rounded-lg"
              >
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className={`p-4 rounded-lg ${
                importResult.success > 0 
                  ? 'bg-green-600/20 border border-green-500/50' 
                  : 'bg-red-600/20 border border-red-500/50'
              }`}>
                <p className="text-white font-medium text-lg">{importResult.message}</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-green-600/10 border border-green-500/30 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-green-400">{importResult.success}</p>
                  <p className="text-gray-400 text-sm mt-1">成功导入</p>
                </div>
                <div className="bg-yellow-600/10 border border-yellow-500/30 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-yellow-400">{importResult.skipped || 0}</p>
                  <p className="text-gray-400 text-sm mt-1">跳过重复</p>
                </div>
                <div className="bg-red-600/10 border border-red-500/30 rounded-lg p-4 text-center">
                  <p className="text-2xl font-bold text-red-400">{importResult.failed}</p>
                  <p className="text-gray-400 text-sm mt-1">导入失败</p>
                </div>
              </div>

              {importResult.successList && importResult.successList.length > 0 && (
                <div className="bg-green-600/10 border border-green-500/30 rounded-lg p-4">
                  <h4 className="text-green-400 font-medium mb-2">✓ 成功导入 ({importResult.successList.length})</h4>
                  <div className="flex flex-wrap gap-2">
                    {importResult.successList.map((title, index) => (
                      <span key={index} className="px-2 py-1 bg-green-600/20 text-green-300 text-sm rounded">
                        {title}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {importResult.skippedList && importResult.skippedList.length > 0 && (
                <div className="bg-yellow-600/10 border border-yellow-500/30 rounded-lg p-4">
                  <h4 className="text-yellow-400 font-medium mb-2">⚠ 跳过重复 ({importResult.skippedList.length})</h4>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {importResult.skippedList.map((item, index) => (
                      <div key={index} className="text-sm">
                        <span className="text-yellow-300">{item.title}</span>
                        <span className="text-gray-400 ml-2">— {item.reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {importResult.failedList && importResult.failedList.length > 0 && (
                <div className="bg-red-600/10 border border-red-500/30 rounded-lg p-4">
                  <h4 className="text-red-400 font-medium mb-2">✗ 导入失败 ({importResult.failedList.length})</h4>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {importResult.failedList.map((item, index) => (
                      <div key={index} className="text-sm">
                        <span className="text-red-300">{item.title}</span>
                        <span className="text-gray-400 ml-2">— {item.reason}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-4 p-6 border-t border-gray-700">
              <button
                onClick={() => {
                  setShowResultModal(false);
                  setImportResult(null);
                  setShowImportModal(false);
                }}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors"
              >
                返回列表
              </button>
              <button
                onClick={() => {
                  setShowResultModal(false);
                  setImportResult(null);
                }}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors"
              >
                继续导入
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
