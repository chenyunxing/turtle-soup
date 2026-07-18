import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Soup, Difficulty } from '../../shared/types';
import { useSearchSoups, getDifficultyLabel, getDifficultyColor, getDefaultGradient } from '../hooks/useSoups';
import { Puzzle, Filter, Star, Search, X, ChevronLeft, ChevronRight, ArrowLeft, ArrowRight } from 'lucide-react';

const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
const difficultyLabels: Record<Difficulty, string> = {
  easy: '简单',
  medium: '中等',
  hard: '困难',
};

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function Home() {
  const [keyword, setKeyword] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'all'>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [jumpPage, setJumpPage] = useState('');
  const [allTypes, setAllTypes] = useState<string[]>([]);
  
  const { result, loading, error, search } = useSearchSoups();

  useEffect(() => {
    const fetchAllTypes = async () => {
      try {
        const response = await fetch(`${API_BASE}/api/soups?pageSize=999`);
        const data = await response.json();
        const soups = (data.data || data) as Soup[];
        const types = [...new Set(soups.map(s => s.type))];
        setAllTypes(types);
      } catch (err) {
        console.error('Failed to fetch types:', err);
      }
    };
    fetchAllTypes();
  }, []);

  useEffect(() => {
    search({
      keyword,
      difficulty: selectedDifficulty,
      type: selectedType
    }, currentPage);
  }, [keyword, selectedDifficulty, selectedType, currentPage, search]);

  const handleSearch = () => {
    setCurrentPage(1);
  };

  const handleClear = () => {
    setKeyword('');
    setSelectedDifficulty('all');
    setSelectedType('all');
    setCurrentPage(1);
  };

  const goToPage = (page: number) => {
    if (page >= 1 && page <= result.totalPages) {
      setCurrentPage(page);
    }
  };

  const handleJumpPage = () => {
    const page = parseInt(jumpPage);
    if (!isNaN(page) && page >= 1 && page <= result.totalPages) {
      setCurrentPage(page);
      setJumpPage('');
    }
  };

  const handleJumpPageKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleJumpPage();
    }
  };

  const goToFirst = () => goToPage(1);
  const goToLast = () => goToPage(result.totalPages);
  const goToPrev = () => goToPage(currentPage - 1);
  const goToNext = () => goToPage(currentPage + 1);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950 flex items-center justify-center">
        <div className="animate-pulse">
          <Puzzle className="w-16 h-16 text-purple-400" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950 flex items-center justify-center">
        <div className="text-red-400">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-indigo-950 to-slate-950">
      <header className="bg-black/30 backdrop-blur-md border-b border-purple-500/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Puzzle className="w-8 h-8 text-purple-400" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              海龟汤
            </h1>
          </div>
          <Link 
            to="/admin" 
            className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors flex items-center gap-2"
          >
            <Star className="w-4 h-4" />
            管理
          </Link>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 via-pink-600/20 to-indigo-600/20"></div>
        <div className="relative max-w-7xl mx-auto px-4 py-16 text-center">
          <h2 className="text-5xl font-bold text-white mb-4">
            挑战你的思维极限
          </h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-8">
            海龟汤是一种情境猜谜游戏，通过提问来还原完整故事。
            每一个谜题背后都藏着意想不到的真相。
          </p>

          <div className="max-w-xl mx-auto relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="w-5 h-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="搜索标题或题目内容..."
              className="w-full pl-12 pr-32 py-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
            />
            <div className="absolute inset-y-0 right-0 pr-2 flex items-center gap-2">
              {keyword && (
                <button
                  onClick={handleClear}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors"
                  title="清空搜索"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              )}
              <button
                onClick={handleSearch}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                搜索
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-6">
          <Filter className="w-5 h-5 text-purple-400" />
          <h3 className="text-lg font-semibold text-white">筛选</h3>
        </div>

        <div className="flex flex-wrap gap-4 mb-8">
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedDifficulty('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedDifficulty === 'all'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              全部难度
            </button>
            {difficulties.map(difficulty => (
              <button
                key={difficulty}
                onClick={() => setSelectedDifficulty(difficulty)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedDifficulty === difficulty
                    ? `${getDifficultyColor(difficulty)} text-white`
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                {difficultyLabels[difficulty]}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setSelectedType('all')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                selectedType === 'all'
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/10 text-gray-300 hover:bg-white/20'
              }`}
            >
              全部类型
            </button>
            {allTypes.map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedType === type
                    ? 'bg-pink-600 text-white'
                    : 'bg-white/10 text-gray-300 hover:bg-white/20'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {result.total > 0 && (
          <div className="flex items-center justify-between mb-4 text-gray-400">
            <span>共 {result.total} 条结果</span>
            <span>第 {currentPage} / {result.totalPages} 页</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {result.data.map((soup: Soup) => (
            <Link
              key={soup.id}
              to={`/soup/${soup.id}`}
              className="group bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl overflow-hidden hover:border-purple-500/50 transition-all duration-300 hover:transform hover:scale-[1.02]"
            >
              <div className="relative h-48 overflow-hidden">
                {soup.coverImage ? (
                  <img
                    src={soup.coverImage}
                    alt={soup.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className={`w-full h-full ${getDefaultGradient(soup.type)} flex items-center justify-center`}>
                    <Puzzle className="w-16 h-16 text-white/30" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
                <div className="absolute bottom-4 left-4 right-4 flex gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${getDifficultyColor(soup.difficulty)}`}>
                    {getDifficultyLabel(soup.difficulty)}
                  </span>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-pink-600 text-white">
                    {soup.type}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-purple-400 transition-colors">
                  {soup.title}
                </h3>
                <p className="text-gray-400 text-sm line-clamp-3">
                  {soup.soupFace}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {result.total === 0 && (
          <div className="text-center py-16">
            <Puzzle className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">没有找到符合条件的海龟汤</p>
          </div>
        )}

        {result.total > 0 && result.totalPages > 1 && (
          <div className="flex items-center justify-center mt-8">
            <div className="flex items-center gap-2 bg-white/5 backdrop-blur-sm rounded-xl p-2 border border-white/10">
              <button
                onClick={goToFirst}
                disabled={currentPage === 1}
                className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg transition-colors"
                title="第一页"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                onClick={goToPrev}
                disabled={currentPage === 1}
                className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg transition-colors"
                title="上一页"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, result.totalPages) }, (_, i) => {
                  let pageNum;
                  if (result.totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= result.totalPages - 2) {
                    pageNum = result.totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => goToPage(pageNum)}
                      className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium transition-all ${
                        pageNum === currentPage
                          ? 'bg-purple-600 text-white'
                          : 'bg-white/10 text-gray-300 hover:bg-white/20'
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={goToNext}
                disabled={currentPage === result.totalPages}
                className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg transition-colors"
                title="下一页"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <button
                onClick={goToLast}
                disabled={currentPage === result.totalPages}
                className="w-10 h-10 flex items-center justify-center bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg transition-colors"
                title="最后一页"
              >
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-2 ml-4 pl-4 border-l border-white/20">
                <span className="text-gray-400 text-sm">跳转至</span>
                <input
                  type="number"
                  value={jumpPage}
                  onChange={(e) => setJumpPage(e.target.value)}
                  onKeyDown={handleJumpPageKeyDown}
                  min="1"
                  max={result.totalPages}
                  className="w-16 px-2 py-1 bg-white/10 border border-white/20 rounded-lg text-white text-sm focus:outline-none focus:border-purple-500 text-center"
                  placeholder="页码"
                />
                <button
                  onClick={handleJumpPage}
                  className="px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white text-sm rounded-lg transition-colors"
                >
                  跳转
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      <footer className="bg-black/30 border-t border-white/10 py-8 mt-16">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500">
          <p>© 2024 海龟汤 - 挑战你的思维极限</p>
        </div>
      </footer>
    </div>
  );
}
