import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ReportsManagement.css';

function ReportsManagement() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [selectedReports, setSelectedReports] = useState([]);

  // Mock data - sẽ được thay thế bằng API call
  // const mockReports = [
  //   {
  //     id: 1,
  //     fileName: 'Báo cáo sự kiện tháng 1',
  //     createdDate: '2024-01-15',
  //     creator: 'Nguyễn Văn A',
  //     status: 'Đã xử lý',
  //   }
  // ];

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedReports(reports.map(report => report.id));
    } else {
      setSelectedReports([]);
    }
  };

  const handleSelectReport = (reportId) => {
    if (selectedReports.includes(reportId)) {
      setSelectedReports(selectedReports.filter(id => id !== reportId));
    } else {
      setSelectedReports([...selectedReports, reportId]);
    }
  };

  const handleDeleteSelected = () => {
    if (selectedReports.length === 0) {
      alert('Vui lòng chọn báo cáo để xóa');
      return;
    }
    if (window.confirm(`Bạn có chắc muốn xóa ${selectedReports.length} báo cáo?`)) {
      setReports(reports.filter(report => !selectedReports.includes(report.id)));
      setSelectedReports([]);
    }
  };

  const handleViewReport = (reportId) => {
    console.log('View report:', reportId);
    // TODO: Navigate to report detail or open modal
  };

  const handleDownloadReport = (reportId) => {
    console.log('Download report:', reportId);
    // TODO: Implement download functionality
  };

  return (
    <div className="reports-management">
      <div className="reports-layout">
        {/* Sidebar */}
        <div className="reports-sidebar">
          <div className="organizer-header">
            <div className="organizer-icon">📅</div>
            <h2>Organizer Center</h2>
          </div>

          <div className="sidebar-menu">
            <div className="menu-item" onClick={() => navigate('/my-events')}>
              <span className="menu-icon">📅</span>
              <span>Sự kiện của tôi</span>
            </div>
            <div className="menu-item active">
              <span className="menu-icon">📁</span>
              <span>Quản lý báo cáo</span>
            </div>
            <div className="menu-item">
              <span className="menu-icon">📋</span>
              <span>Điều khoản cho Ban tổ chức</span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="reports-main">
          <div className="reports-header">
            <h1>Quản lý báo cáo</h1>
          </div>

          {/* Action Buttons */}
          {selectedReports.length > 0 && (
            <div className="action-bar">
              <button className="btn-delete-selected" onClick={handleDeleteSelected}>
                🗑️ Xóa đã chọn ({selectedReports.length})
              </button>
            </div>
          )}

          {/* Reports Table */}
          <div className="reports-table-container">
            <table className="reports-table">
              <thead>
                <tr>
                  <th className="checkbox-column">
                    <input 
                      type="checkbox"
                      checked={reports.length > 0 && selectedReports.length === reports.length}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>File</th>
                  <th>Ngày Tạo</th>
                  <th>Người tạo</th>
                  <th>Trạng thái xử lý</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {reports.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      <div className="empty-icon">📭</div>
                      <p>No data</p>
                    </td>
                  </tr>
                ) : (
                  reports.map((report) => (
                    <tr key={report.id}>
                      <td className="checkbox-column">
                        <input 
                          type="checkbox"
                          checked={selectedReports.includes(report.id)}
                          onChange={() => handleSelectReport(report.id)}
                        />
                      </td>
                      <td>{report.fileName}</td>
                      <td>{report.createdDate}</td>
                      <td>{report.creator}</td>
                      <td>
                        <span className={`status-badge ${report.status === 'Đã xử lý' ? 'completed' : 'pending'}`}>
                          {report.status}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="btn-icon btn-view"
                            onClick={() => handleViewReport(report.id)}
                            title="Xem"
                          >
                            👁️
                          </button>
                          <button 
                            className="btn-icon btn-download"
                            onClick={() => handleDownloadReport(report.id)}
                            title="Tải xuống"
                          >
                            ⬇️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReportsManagement;


