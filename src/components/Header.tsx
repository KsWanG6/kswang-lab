/**
 * Header component for the KSWang Lab website
 * Clean and professional header with academic styling
 */
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-ios-card py-8">
      <div className="container mx-auto px-4">
        <div className="text-left">

          <p className="text-lg text-ios-label2">Department of Biomedical Engineering</p>
          <p className="text-sm text-ios-label2 mt-1">University Research Center</p>
        </div>
      </div>
    </header>
  );
};

export default Header;
