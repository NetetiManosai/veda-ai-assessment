'use client';

import React, { useState } from 'react';
import {
  Home,
  Monitor,
  ClipboardList,
  FileText,
  Clock,
  Sparkles,
  PanelLeftClose,
  PanelLeft,
} from 'lucide-react';

const navItems = [
  { icon: Home, label: 'Home', active: false },
  { icon: Monitor, label: 'My Classroom', active: false },
  { icon: ClipboardList, label: 'Assignments', active: false },
  { icon: FileText, label: 'Exams', active: true },
  { icon: Clock, label: 'My Library', active: false },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`hidden md:flex flex-col bg-white border-r border-gray-100 h-screen sticky top-0 transition-all duration-300 ${
        collapsed ? 'w-[68px]' : 'w-[220px]'
      }`}
    >
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand-orange rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">V</span>
          </div>
          {!collapsed && (
            <span className="font-bold text-lg text-brand-dark">VedaAI</span>
          )}
        </div>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          {collapsed ? <PanelLeft size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      <div className="px-3 pt-4 pb-2">
        <button
          className={`flex items-center gap-2 bg-brand-orange text-white rounded-xl py-2.5 font-medium text-sm hover:bg-brand-orange-light transition-colors ${
            collapsed ? 'px-2.5 justify-center' : 'px-4 w-full'
          }`}
        >
          <Sparkles size={16} />
          {!collapsed && <span>AI Teacher&apos;s Toolkit</span>}
        </button>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.label}
            className={`flex items-center gap-3 w-full rounded-xl py-2.5 text-sm transition-colors ${
              collapsed ? 'px-2.5 justify-center' : 'px-3'
            } ${
              item.active
                ? 'text-brand-dark font-semibold bg-gray-50'
                : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
            }`}
          >
            <item.icon size={18} strokeWidth={item.active ? 2.2 : 1.8} />
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className={`border-t border-gray-50 p-4 ${collapsed ? 'hidden' : ''}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-700 text-xs font-bold border border-green-100">
            DPS
          </div>
          <div>
            <p className="text-sm font-semibold text-brand-dark leading-tight">
              Delhi Public School
            </p>
            <p className="text-xs text-gray-400">Bokaro Steel City</p>
          </div>
        </div>
      </div>

      {collapsed && (
        <div className="border-t border-gray-50 p-3 flex justify-center">
          <div className="w-9 h-9 rounded-full bg-green-50 flex items-center justify-center text-green-700 text-[10px] font-bold border border-green-100">
            DPS
          </div>
        </div>
      )}
    </aside>
  );
}
