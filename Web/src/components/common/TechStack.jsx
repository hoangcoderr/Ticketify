import React from 'react';
import './TechStack.css';

const TechStack = () => {
  // Danh sách các công nghệ - có thể mở rộng thêm
  const technologies = [
    { name: 'React', icon: '⚛️', color: '#61DAFB' },
    { name: 'JavaScript', icon: '📜', color: '#F7DF1E' },
    { name: 'Node.js', icon: '🟢', color: '#339933' },
    { name: 'Express', icon: '🚂', color: '#000000' },
    { name: 'MongoDB', icon: '🍃', color: '#47A248' },
    { name: 'PostgreSQL', icon: '🐘', color: '#336791' },
    { name: 'Tailwind CSS', icon: '🎨', color: '#06B6D4' },
    { name: 'HTML5', icon: '🌐', color: '#E34F26' },
    { name: 'CSS3', icon: '💅', color: '#1572B6' },
    { name: 'Git', icon: '📦', color: '#F05032' },
    { name: 'Docker', icon: '🐳', color: '#2496ED' },
    { name: 'AWS', icon: '☁️', color: '#FF9900' },
    { name: 'TypeScript', icon: '📘', color: '#3178C6' },
    { name: 'Framer Motion', icon: '✨', color: '#0055FF' },
    { name: 'REST API', icon: '🔌', color: '#FF6B6B' },
    { name: 'GraphQL', icon: '🔷', color: '#E10098' },
    { name: 'Redis', icon: '⚡', color: '#DC382D' },
    { name: 'Vue.js', icon: '🟩', color: '#4FC08D' },
    { name: 'Angular', icon: '🔄', color: '#DD0031' },
    { name: 'Next.js', icon: '▲', color: '#000000' },
    { name: 'Python', icon: '🐍', color: '#3776AB' },
    { name: 'Django', icon: '🎸', color: '#092E20' },
    { name: 'Laravel', icon: '🔴', color: '#FF2D20' },
    { name: 'PHP', icon: '🐘', color: '#777BB4' },
    { name: 'Figma', icon: '🎨', color: '#F24E1E' },
    { name: 'Webpack', icon: '📦', color: '#8DD6F9' },
    { name: 'NPM', icon: '📦', color: '#CB3837' },
    { name: 'Jest', icon: '🧪', color: '#C21325' },
  ];

  // Tạo 2 hàng logo xoay
  const createLogoRow = (items, reverse = false) => {
    const rowItems = items.map((tech, index) => {
      const angle = (360 / items.length) * index;
      const delay = index * 0.1;
      
      return (
        <div
          key={tech.name}
          className="tech-logo"
          style={{
            '--angle': `${angle}deg`,
            '--delay': `${delay}s`,
            '--reverse': reverse ? -1 : 1,
          }}
        >
          <div className="tech-icon" style={{ '--color': tech.color }}>
            <span className="tech-emoji">{tech.icon}</span>
          </div>
          <span className="tech-name">{tech.name}</span>
        </div>
      );
    });

    return rowItems;
  };

  // Chia đôi danh sách cho 2 vòng xoay
  const firstRow = technologies.slice(0, 14);
  const secondRow = technologies.slice(14);

  return (
    <section className="tech-stack-section">
      <div className="tech-stack-container">
        {/* Tiêu đề */}
        <div className="tech-header">
          <h2 className="tech-title">
            <span className="tech-title-gradient">Công Nghệ</span>
            <span className="tech-title-white">Chúng Tôi Sử Dụng</span>
          </h2>
          <p className="tech-subtitle">
            Luôn cập nhật và sử dụng các công nghệ tiên tiến nhất
          </p>
        </div>

        {/* Vòng xoay 1 */}
        <div className="tech-carousel-wrapper">
          <div className="tech-carousel tech-carousel-1">
            {createLogoRow(firstRow, false)}
          </div>
        </div>

        {/* Vòng xoay 2 - xoay ngược lại */}
        <div className="tech-carousel-wrapper">
          <div className="tech-carousel tech-carousel-2">
            {createLogoRow(secondRow, true)}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TechStack;
