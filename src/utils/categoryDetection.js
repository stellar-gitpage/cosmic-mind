/**
 * Detects the category for a win based on its text content
 * @param {string} winText - The win text to categorize
 * @returns {Object} Category object with name, color, and icon
 */
export const getCategoryForWin = (winText) => {
  const text = winText.toLowerCase();
  
  if (text.includes('gym') || text.includes('workout') || text.includes('exercise') || text.includes('run') || text.includes('lift') || text.includes('pr') || text.includes('cardio') || text.includes('fitness') || text.includes('train')) {
    return { name: 'Fitness', color: '#34d399', icon: 'Dumbbell' };
  }
  if (text.includes('code') || text.includes('program') || text.includes('debug') || text.includes('deploy') || text.includes('build') || text.includes('app') || text.includes('tech')) {
    return { name: 'Tech', color: '#60a5fa', icon: 'Code' };
  }
  if (text.includes('read') || text.includes('book') || text.includes('learn') || text.includes('study') || text.includes('course') || text.includes('knowledge') || text.includes('research') || text.includes('physics') || text.includes('math') || text.includes('quantum')) {
    return { name: 'Knowledge', color: '#a78bfa', icon: 'Book' };
  }
  if (text.includes('friend') || text.includes('family') || text.includes('talk') || text.includes('call') || text.includes('connect') || text.includes('social') || text.includes('relationship')) {
    return { name: 'Social', color: '#f472b6', icon: 'Heart' };
  }
  if (text.includes('work') || text.includes('meeting') || text.includes('project') || text.includes('client') || text.includes('business') || text.includes('career')) {
    return { name: 'Work', color: '#fbbf24', icon: 'Briefcase' };
  }
  if (text.includes('meditat') || text.includes('journal') || text.includes('reflect') || text.includes('think') || text.includes('mindful') || text.includes('mental')) {
    return { name: 'Mindfulness', color: '#2dd4bf', icon: 'Brain' };
  }
  if (text.includes('creat') || text.includes('design') || text.includes('art') || text.includes('music') || text.includes('write') || text.includes('paint')) {
    return { name: 'Creative', color: '#fb7185', icon: 'Palette' };
  }
  if (text.includes('goal') || text.includes('achieve') || text.includes('complete') || text.includes('finish') || text.includes('accomplish')) {
    return { name: 'Goals', color: '#22d3ee', icon: 'Target' };
  }
  
  return { name: 'Other', color: '#4ade80', icon: 'Star' };
};

/**
 * Gets the icon component for a given icon name
 * Components should import icons from lucide-react and pass them to this function
 * @param {string} iconName - Name of the icon
 * @param {Object} iconMap - Map of icon names to icon components
 * @returns {Component} Lucide React icon component
 */
export const getIconComponent = (iconName, iconMap) => {
  return iconMap[iconName] || iconMap['Star'];
};

/**
 * Extracts tags from win texts
 * @param {Array<string>} wins - Array of win texts
 * @returns {Array<string>} Array of extracted tags
 */
export const extractTags = (wins) => {
  const keywords = ['workout', 'gym', 'exercise', 'run', 'fitness', 
                   'code', 'coding', 'project', 'programming',
                   'read', 'reading', 'book', 'learn',
                   'friend', 'family', 'connection', 'call',
                   'meditate', 'journal', 'reflect'];
  
  const tags = new Set();
  const allText = wins.join(' ').toLowerCase();
  
  keywords.forEach(keyword => {
    if (allText.includes(keyword)) {
      tags.add(keyword);
    }
  });

  return Array.from(tags);
};
