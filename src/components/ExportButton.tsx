import React from 'react';

interface ExportButtonProps {
  onClick: () => void;
  isExporting: boolean;
}

const ExportButton: React.FC<ExportButtonProps> = ({ onClick, isExporting }) => (
  <button
    onClick={onClick}
    disabled={isExporting}
    className="px-8 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 text-white text-lg font-semibold rounded-xl shadow-md transition-colors duration-150 tracking-wide"
    style={{ fontFamily: '"PingFang TC", "Microsoft JhengHei", sans-serif' }}
  >
    {isExporting ? '匯出中...' : '匯出圖片'}
  </button>
);

export default ExportButton;
