import React from 'react';

/**
 * DevMobilePreview – A dev-only phone frame embedding the site in an iframe.
 * Shown only when import.meta.env.DEV === true
 */
export const DevMobilePreview = ({ visible, fullScreen = false }) => {
  if (!import.meta.env.DEV || !visible) return null;

  const frameW = 390;
  const frameH = 844;

  const containerStyle = fullScreen
    ? { width: '100vw', height: '100vh', border: 'none', borderRadius: 0 }
    : { width: frameW + 28, height: frameH + 28, borderRadius: 40 };

  return (
    <div
      className={
        fullScreen
          ? 'fixed inset-0 flex justify-center items-center bg-black'
          : 'fixed bottom-4 right-4 shadow-2xl z-50 border-[14px] border-gray-800 bg-black/90'
      }
      style={containerStyle}
    >
      <iframe
        title="Mobile preview"
        src="/"
        width={fullScreen ? '100%' : frameW}
        height={fullScreen ? '100%' : frameH}
        style={{ border: 'none', borderRadius: fullScreen ? 0 : 26 }}
        className={fullScreen ? '' : 'rounded-[26px] overflow-hidden'}
      />
    </div>
  );
};
