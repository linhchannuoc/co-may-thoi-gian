import React, { useState, useEffect, useRef, useMemo } from 'react';
import { supabase } from './supabaseClient';
import { QRCodeSVG } from 'qrcode.react';
import {
  MapPin, Compass, Clock, Flame, Coins, Crown, Play, Pause, SkipForward,
  Share2, Copy, Check, ShoppingBag, User, Sparkles, ChevronRight, ChevronLeft,
  Lock, Plus, X, Award, ShieldCheck, Ticket, Coffee, ArrowRight, Settings,
  LogOut, Car, Bike, Navigation, AlertCircle, Zap, Users, Image as ImageIcon,
  Palette, Tag, CheckCircle2, RefreshCw, Bus, Eye, EyeOff, PictureInPicture2
} from 'lucide-react';

// ==========================================
// DATASETS & CONSTANTS
// ==========================================

// All 34 Vietnam Provinces/Cities
// All 34 Vietnam Provinces/Cities (Chuẩn 34 ĐVHC cấp tỉnh theo Nghị quyết 202/2025/QH15)
const PROVINCES_34 = [
  "Hà Nội", "TP. Hồ Chí Minh", "Đà Nẵng", "Hải Phòng", "Cần Thơ",
  "Huế", "Đồng Nai", "Tây Ninh", "Lâm Đồng", "Khánh Hòa",
  "Quảng Ninh", "Nghệ An", "Thanh Hóa", "Tuyên Quang", "Phú Thọ",
  "Vĩnh Long", "An Giang", "Đắk Lắk", "Gia Lai", "Quảng Ngãi",
  "Lai Châu", "Đồng Tháp", "Lạng Sơn", "Điện Biên", "Quảng Trị",
  "Hà Tĩnh", "Ninh Bình", "Hưng Yên", "Thái Nguyên", "Lào Cai",
  "Sơn La", "Bắc Ninh", "Cao Bằng", "Cà Mau"
];

// STRICT COIN TOP-UP PACKAGES (5k=299, 6k=399, 8k=699, 10k=999)
const TOPUP_PACKAGES = [
  { priceVnd: '5.000đ', coins: 299, label: 'Gói Tân Thủ 🐥' },
  { priceVnd: '6.000đ', coins: 399, label: 'Gói Phượt Thủ 🛵' },
  { priceVnd: '8.000đ', coins: 699, label: 'Gói Tiết Kiệm ⚡' },
  { priceVnd: '10.000đ', coins: 999, label: 'Gói Siêu Cấp 🏆' }
];

// VEHICLE CATEGORIES (4 Tiers: Xe máy 2C, Ô tô 4C, Ô tô 7C, Ô tô 16C)
const VEHICLE_TYPES = [
  {
    id: 'motorbike',
    name: 'Xe Máy',
    capacityLabel: '1 - 2 người',
    maxCapacity: 2,
    icon: '🛵',
    requiresPremium: false,
    desc: 'Linh hoạt phượt đôi 1-2 người.'
  },
  {
    id: 'car4',
    name: 'Ô Tô 4 Chỗ',
    capacityLabel: '1 - 4 người',
    maxCapacity: 4,
    icon: '🚘',
    requiresPremium: false,
    desc: 'Sedan êm ái cho nhóm nhỏ.'
  },
  {
    id: 'car7',
    name: 'Ô Tô 7 Chỗ',
    capacityLabel: '1 - 7 người',
    maxCapacity: 7,
    icon: '🚙',
    requiresPremium: true,
    desc: 'SUV gầm cao rộng rãi cho nhóm bạn.'
  },
  {
    id: 'car16',
    name: 'Ô Tô 16 Chỗ',
    capacityLabel: '1 - 16 người',
    maxCapacity: 16,
    icon: '🚐',
    requiresPremium: true,
    desc: 'Minibus cho cả tập thể đông vui.'
  }
];

// UNIFIED VEHICLE SKINS DATASET (Shared 100% with Shop & Vehicle Selector)
const VEHICLE_SKINS_DATA = [
  // --- XE MÁY (1-2 người: Free mặc định + Coin skins) ---
  {
    id: 'cub_classic',
    typeId: 'motorbike',
    typeName: 'Xe máy',
    name: 'Xe máy — Cub 50cc Red Classic',
    shortName: 'Cub 50cc Red',
    accessType: 'free', // 'free' | 'coin' | 'premium'
    price: 0,
    color: '#CA4A6B',
    bgColor: '#FCE7F3',
    desc: 'Xe máy Cub hoài cổ, nhẹ nhàng dạo phố.'
  },
  {
    id: 'wave_red',
    typeId: 'motorbike',
    typeName: 'Xe máy',
    name: 'Xe máy — Wave Alpha Đỏ Thắm',
    shortName: 'Wave Alpha Đỏ',
    accessType: 'free',
    price: 0,
    color: '#DC2626',
    bgColor: '#FEE2E2',
    desc: 'Xe máy số quốc dân bền bỉ vạn dặm.'
  },
  {
    id: 'vespa_cream',
    typeId: 'motorbike',
    typeName: 'Xe máy',
    name: 'Xe máy — Vespa Ý Vintage Cream',
    shortName: 'Vespa Ý Cream',
    accessType: 'coin',
    price: 299,
    color: '#D97706',
    bgColor: '#FEF3C7',
    desc: 'Scooter thanh lịch mang hơi thở nước Ý.'
  },
  {
    id: 'cyber_motor',
    typeId: 'motorbike',
    typeName: 'Xe máy',
    name: 'Xe máy — Cyberbike 2099 Neon',
    shortName: 'Cyberbike 2099',
    accessType: 'coin',
    price: 399,
    color: '#7C3AED',
    bgColor: '#EDE9FE',
    desc: 'Xe máy đèn hào quang viễn tưởng cực ngầu.'
  },
  {
    id: 'bike-ducati-red',
    typeId: 'motorbike',
    typeName: 'Xe máy',
    name: 'Xe máy – Ducati Panigale V4',
    shortName: 'Ducati Panigale V4',
    accessType: 'coin',
    price: 899,
    color: '#E11D48',
    bgColor: '#FFE4E6',
    desc: 'Siêu mô tô phân khối lớn Ducati đỏ thể thao đầy uy lực.'
  },

    {
    id: 'bike-noel-reindeer',
    typeId: 'motorbike',
    typeName: 'Xe máy',
    name: 'Xe máy — Tuần Lộc Rudolph Mũi Đỏ 🎄',
    shortName: 'Tuần Lộc Rudolph',
    accessType: 'coin',
    isNoelLimited: true,
    price: 50,
    color: '#B45309',
    bgColor: '#FEF2F2',
    desc: '🎄 LIMITED NOEL: Tuần lộc mũi đỏ phát sáng chở túi quà Giáng Sinh.'
  },

  // --- Ô TÔ 4 CHỖ (1-4 người: Free mặc định + Coin skins) ---
  {
    id: 'vios_red',
    typeId: 'car4',
    typeName: 'Ô tô 4 chỗ',
    name: 'Ô tô 4 chỗ — Sedan Vios Đỏ Thắm',
    shortName: 'Sedan Vios Đỏ',
    accessType: 'free',
    price: 0,
    color: '#DC2626',
    bgColor: '#FEE2E2',
    desc: 'Sedan 4 chỗ tiêu chuẩn an toàn.'
  },
  {
    id: 'mini_cooper',
    typeId: 'car4',
    typeName: 'Ô tô 4 chỗ',
    name: 'Ô tô 4 chỗ — Mini Cooper Vàng Chanh',
    shortName: 'Mini Cooper Vàng',
    accessType: 'coin',
    price: 399,
    color: '#CA8A04',
    bgColor: '#FEF9C3',
    desc: 'Sedan 4 chỗ nhỏ gọn cá tính.'
  },
  {
    id: 'f1_sport',
    typeId: 'car4',
    typeName: 'Ô tô 4 chỗ',
    name: 'Ô tô 4 chỗ — Siêu Xe F1 Monaco GP',
    shortName: 'Siêu Xe F1 Monaco',
    accessType: 'coin',
    price: 699,
    color: '#E11D48',
    bgColor: '#FFE4E6',
    desc: 'Tốc độ đường đua F1 Monaco bứt phá.'
  },
  {
    id: 'car4-ferrari-sf90',
    typeId: 'car4',
    typeName: 'Ô tô 4 chỗ',
    name: 'Ô tô 4 chỗ – Ferrari SF90 Stradale',
    shortName: 'Ferrari SF90',
    accessType: 'coin',
    price: 1499,
    color: '#DC2626',
    bgColor: '#FEE2E2',
    desc: 'Siêu xe Ferrari SF90 đỏ rực bứt tốc mọi cung đường.'
  },
  {
    id: 'car4-porsche-911',
    typeId: 'car4',
    typeName: 'Ô tô 4 chỗ',
    name: 'Ô tô 4 chỗ – Porsche 911 GT3 Hồng Pastel',
    shortName: 'Porsche 911 GT3',
    accessType: 'coin',
    price: 1799,
    color: '#F472B6',
    bgColor: '#FCE7F3',
    desc: 'Siêu phẩm Porsche 911 GT3 sắc hồng pastel cực hiếm.'
  },

    {
    id: 'car4-noel-sleigh',
    typeId: 'car4',
    typeName: 'Ô tô 4 chỗ',
    name: 'Ô tô 4 chỗ — Xe Trượt Tuyết Ông Già Noel 🎅',
    shortName: 'Xe Tuyết Santa',
    accessType: 'coin',
    isNoelLimited: true,
    price: 50,
    color: '#DC2626',
    bgColor: '#FEF2F2',
    desc: '🎄 LIMITED NOEL: Cỗ xe trượt tuyết đỏ viền vàng chất đầy hộp quà.'
  },

  // --- Ô TÔ 7 CHỖ (1-7 người: 100% PREMIUM) ---
  {
    id: 'suv_white',
    typeId: 'car7',
    typeName: 'Ô tô 7 chỗ',
    name: 'Ô tô 7 chỗ — SUV 7 Chỗ Trắng Tuyết',
    shortName: 'SUV 7C Trắng',
    accessType: 'premium',
    price: 0,
    color: '#2563EB',
    bgColor: '#DBEAFE',
    desc: 'Đặc quyền Premium: SUV 7 chỗ gầm cao xuyên Việt.'
  },
  {
    id: 'suv_jungle',
    typeId: 'car7',
    typeName: 'Ô tô 7 chỗ',
    name: 'Ô tô 7 chỗ — SUV Địa Hình Xanh Rừng',
    shortName: 'SUV Xanh Rừng',
    accessType: 'premium',
    price: 0,
    color: '#059669',
    bgColor: '#D1FAE5',
    desc: 'Đặc quyền Premium: SUV 7 chỗ chinh phục đồi núi.'
  },
  {
    id: 'campervan',
    typeId: 'car7',
    typeName: 'Ô tô 7 chỗ',
    name: 'Ô tô 7 chỗ — Campervan Cắm Trại 7C',
    shortName: 'Campervan Chill',
    accessType: 'premium',
    price: 0,
    color: '#D97706',
    bgColor: '#FEF3C7',
    desc: 'Đặc quyền Premium: Xe nhà di động full tiện nghi.'
  },
  {
    id: 'car7-gwagon-g63',
    typeId: 'car7',
    typeName: 'Ô tô 7 chỗ',
    name: 'Ô tô 7 chỗ – Mercedes G-Wagon G63 Đen Nhám',
    shortName: 'Mercedes G63 Đen',
    accessType: 'premium',
    isPremium: true,
    price: 0,
    color: '#334155',
    bgColor: '#E2E8F0',
    desc: 'Đặc quyền Premium: Ông vua địa hình G-Wagon G63 xám đen nhám.'
  },

  // --- Ô TÔ 16 CHỖ (1-16 người: 100% PREMIUM) ---
  {
    id: 'transit_silver',
    typeId: 'car16',
    typeName: 'Ô tô 16 chỗ',
    name: 'Ô tô 16 chỗ — Transit Xám Bạc',
    shortName: 'Transit 16C Xám',
    accessType: 'premium',
    price: 0,
    color: '#475569',
    bgColor: '#F1F5F9',
    desc: 'Đặc quyền Premium: Minibus 16 chỗ cho cả đại đội.'
  },
  {
    id: 'limo_vip16',
    typeId: 'car16',
    typeName: 'Ô tô 16 chỗ',
    name: 'Ô tô 16 chỗ — Limousine Hoàng Kim VIP',
    shortName: 'Limousine 16C Gold',
    accessType: 'premium',
    price: 0,
    color: '#B45309',
    bgColor: '#FEF3C7',
    desc: 'Đặc quyền Premium: Minibus 16 chỗ hạng thương gia.'
  },
  {
    id: 'hyper_bus16',
    typeId: 'car16',
    typeName: 'Ô tô 16 chỗ',
    name: 'Ô tô 16 chỗ — HyperBus 16Chỗ Tương Lai',
    shortName: 'HyperBus 16C',
    accessType: 'premium',
    price: 0,
    color: '#0284C7',
    bgColor: '#E0F2FE',
    desc: 'Đặc quyền Premium: Chuyến xe buýt công nghệ cao.'
  },
  {
    id: 'car16-mercedes-sprinter',
    typeId: 'car16',
    typeName: 'Ô tô 16 chỗ',
    name: 'Ô tô 16 chỗ – Mercedes Sprinter Limousine VIP',
    shortName: 'Mercedes Sprinter VIP',
    accessType: 'premium',
    isPremium: true,
    price: 0,
    color: '#1F2937',
    bgColor: '#E5E7EB',
    desc: 'Đặc quyền Premium: Chuyên cơ mặt đất 16 chỗ chuẩn chủ tịch.'
  },
  {
    id: 'car16-bus2tang-saigon',
    typeId: 'car16',
    typeName: 'Ô tô 16 chỗ',
    name: 'Ô tô 16 chỗ – Xe Buýt 2 Tầng Ngắm Cảnh',
    shortName: 'Xe Buýt 2 Tầng',
    accessType: 'premium',
    isPremium: true,
    price: 0,
    color: '#BE123C',
    bgColor: '#FFE4E6',
    desc: 'Đặc quyền Premium: Xe buýt 2 tầng mui trần đưa cả đội đi phượt xuyên Việt.'
  }
];

// MAP THEMES CATALOG (Default White + Coin & Premium Themes)
const MAP_THEMES = [
  {
    id: 'theme_default',
    title: 'Mặc Định Trắng Modern Neobrutalism',
    accessType: 'free',
    price: 0,
    bgColor: '#FFFFFF',
    borderStyle: 'border-[#0D0706]',
    trackBg: '#E2E8F0',
    progressColor: '#70973F',
    textColor: '#0D0706',
    desc: 'Nền trắng sáng, đường viền đen Neobrutalism sắc nét.'
  },
  {
    id: 'map_hanoi_autumn',
    title: 'Giao Diện Mùa Thu Hà Nội',
    accessType: 'coin',
    price: 299,
    bgColor: '#FEF3C7',
    borderStyle: 'border-amber-900',
    trackBg: '#FDE68A',
    progressColor: '#D97706',
    textColor: '#78350F',
    desc: 'Sắc thu vàng ấm áp cùng lá phong rụng nhè nhẹ.'
  },
  {
    id: 'map_neon_night',
    title: 'Giao Diện Neon Night Dạ Quang',
    accessType: 'coin',
    price: 399,
    bgColor: '#0F172A',
    borderStyle: 'border-cyan-400',
    trackBg: '#334155',
    progressColor: '#06B6D4',
    textColor: '#F8FAFC',
    desc: 'Nền đêm cyberpunk với đường chạy dạ quang phát sáng.'
  },
  {
    id: 'map_sunset_beach',
    title: 'Giao Diện Hoàng Hôn Biển',
    accessType: 'coin',
    price: 699,
    bgColor: '#FFE4E6',
    borderStyle: 'border-rose-900',
    trackBg: '#FECDD3',
    progressColor: '#E11D48',
    textColor: '#881337',
    desc: 'Mặt biển hoàng hôn lãng mạn mộng mơ.'
  },
  {
    id: 'map_retro_papyrus',
    title: 'Giao Diện Retro Giấy Dó Cổ',
    accessType: 'premium',
    price: 0,
    bgColor: '#F5E6D3',
    borderStyle: 'border-amber-950',
    trackBg: '#E7D4C0',
    progressColor: '#B45309',
    textColor: '#451A03',
    desc: 'Đặc quyền Premium: Bản đồ kho báu cổ kính vẽ tay trên giấy dó.'
  },
  {
    id: 'map_tet_holiday',
    title: 'Giao Diện Tết Cổ Truyền',
    accessType: 'premium',
    price: 0,
    bgColor: '#FEF2F2',
    borderStyle: 'border-red-900',
    trackBg: '#FCA5A5',
    progressColor: '#DC2626',
    textColor: '#7F1D1D',
    desc: 'Đặc quyền Premium: Sắc đỏ may mắn và hoa đào nở rộ mừng Xuân.'
  },
  {
    id: 'map-dalat-mist',
    title: 'Giao Diện Sương Mù Đà Lạt',
    accessType: 'coin',
    isPremium: false,
    price: 149,
    bgColor: '#1E3A2F',
    borderStyle: 'border-emerald-200',
    trackBg: '#335C4C',
    progressColor: '#F3F4F6',
    textColor: '#F3F4F6',
    desc: 'Sắc xanh thông trầm ấm cùng đường chạy trắng sương sớm dịu mắt.'
  },
  {
    id: 'map-galaxy-space',
    title: 'Giao Diện Vũ Trụ Ngân Hà',
    accessType: 'premium',
    isPremium: true,
    price: 0,
    bgColor: '#1E1B4B',
    borderStyle: 'border-fuchsia-400',
    trackBg: '#3730A3',
    progressColor: '#E879F9',
    textColor: '#F8FAFC',
    desc: 'Đặc quyền Premium: Du hành xuyên không gian trên dải ngân hà tím neon huyền bí.'
  },
  {
    id: 'map-manga-halftone',
    title: 'Giao Diện Truyện Tranh Manga',
    accessType: 'premium',
    isPremium: true,
    price: 0,
    bgColor: '#FAFAFA',
    borderStyle: 'border-zinc-900',
    trackBg: '#D4D4D8',
    progressColor: '#18181B',
    textColor: '#18181B',
    desc: 'Đặc quyền Premium: Phong cách trang truyện tranh Nhật Bản tương phản đen trắng cực chất.'
  },

    {
    id: 'map-noel-snow',
    title: 'Giao Diện Đêm Tuyết Giáng Sinh 🎄',
    accessType: 'coin',
    isNoelLimited: true,
    price: 50,
    bgColor: '#0B192C',
    borderStyle: 'border-red-500',
    trackBg: '#E2E8F0',
    progressColor: '#EF4444',
    textColor: '#FFFFFF',
    desc: '🎄 LIMITED NOEL: Bầu trời đêm tuyết rơi trắng xóa cùng cây thông Noel lấp lánh.'
  }
];

// STUDY SCENERIES / BACKGROUNDS CATALOG (CẢNH QUAN MÀN HÌNH HỌC TẬP)
const STUDY_SCENERIES = [
  {
    id: 'scenery_white_minimal',
    title: 'Nền Trắng Sáng Tối Giản',
    accessType: 'free',
    price: 0,
    icon: '🤍',
    isLight: true,
    previewBg: '#FFFFFF',
    accentColor: '#1D3412',
    markerBg: '#CECC93',
    cardClass: 'bg-[#FFFFFF] text-[#0D0706] border-[#0D0706]',
    subBoxClass: 'bg-[#CECC93]/40 text-[#1D3412] border-[#0D0706]',
    subBoxAltClass: 'bg-[#FCE7F3] text-[#1D3412] border-[#0D0706]',
    titleColorClass: 'text-[#1D3412]',
    mutedTextClass: 'text-gray-600',
    timerTextClass: 'text-[#1D3412]',
    accentTextClass: 'text-[#CA4A6B]',
    containerStyle: {
      backgroundColor: '#FFFFFF',
      backgroundImage:
        'linear-gradient(to right, rgba(13, 7, 6, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(13, 7, 6, 0.06) 1px, transparent 1px)',
      backgroundSize: '22px 22px'
    },
    desc: 'Không gian nền trắng sáng thoáng đãng, tập trung tối đa ban ngày.'
  },
  {
    id: 'scenery_minimal',
    title: 'Mặc Định Tối Giản',
    accessType: 'free',
    price: 0,
    icon: '🖤',
    isLight: false,
    previewBg: '#0D0706',
    accentColor: '#CECC93',
    markerBg: '#CECC93',
    cardClass: 'bg-[#1C1615] text-[#FFFDF7] border-[#CECC93]/60',
    subBoxClass: 'bg-[#2A2220] text-[#CECC93] border-[#CECC93]/40',
    subBoxAltClass: 'bg-[#2A2220] text-[#FFCCD5] border-[#CECC93]/40',
    titleColorClass: 'text-[#CECC93]',
    mutedTextClass: 'text-[#CECC93]/75',
    timerTextClass: 'text-[#FFFDF7]',
    accentTextClass: 'text-[#FF758F]',
    containerStyle: {
      backgroundColor: '#0D0706',
      backgroundImage:
        'radial-gradient(rgba(206, 204, 147, 0.14) 1px, transparent 1px)',
      backgroundSize: '20px 20px'
    },
    desc: 'Không gian tập trung tối giản độ tương phản cao, bảo vệ mắt.'
  },
  {
    id: 'scenery_lofi_cafe',
    title: 'Quán Cà Phê Lo-fi Ấm Áp',
    accessType: 'coin',
    price: 299,
    icon: '☕',
    isLight: false,
    previewBg: '#3E2723',
    accentColor: '#FDE68A',
    markerBg: '#FDE68A',
    cardClass: 'bg-[#FFF5E4] text-[#2B1B17] border-[#0D0706]',
    subBoxClass: 'bg-[#FDE68A]/55 text-[#3E2723] border-[#0D0706]',
    subBoxAltClass: 'bg-[#FFE4E6] text-[#3E2723] border-[#0D0706]',
    titleColorClass: 'text-[#3E2723]',
    mutedTextClass: 'text-[#6D4C41]',
    timerTextClass: 'text-[#2B1B17]',
    accentTextClass: 'text-[#B45309]',
    containerStyle: {
      backgroundColor: '#2B1B17',
      backgroundImage:
        'linear-gradient(135deg, rgba(202, 74, 107, 0.22) 0%, rgba(217, 119, 6, 0.25) 100%), repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 10px, transparent 10px, transparent 20px)'
    },
    desc: 'Ánh đèn vàng hổ phách ấm cúng như góc quán quen chiều mưa.'
  },
  {
    id: 'scenery_rain_library',
    title: 'Thư Viện Đêm Mưa',
    accessType: 'coin',
    price: 399,
    icon: '🌧️',
    isLight: false,
    previewBg: '#1E293B',
    accentColor: '#7DD3FC',
    markerBg: '#BAE6FD',
    cardClass: 'bg-[#172336] text-[#F1F5F9] border-[#7DD3FC]/55',
    subBoxClass: 'bg-[#22334D] text-[#BAE6FD] border-[#7DD3FC]/40',
    subBoxAltClass: 'bg-[#22334D] text-[#E0F2FE] border-[#7DD3FC]/40',
    titleColorClass: 'text-[#BAE6FD]',
    mutedTextClass: 'text-[#94A3B8]',
    timerTextClass: 'text-[#F8FAFC]',
    accentTextClass: 'text-[#38BDF8]',
    containerStyle: {
      backgroundColor: '#0F172A',
      backgroundImage:
        'linear-gradient(180deg, rgba(14, 116, 144, 0.28) 0%, rgba(15, 23, 42, 0.95) 100%), repeating-linear-gradient(-25deg, rgba(125, 211, 252, 0.08) 0px, rgba(125, 211, 252, 0.08) 2px, transparent 2px, transparent 16px)'
    },
    desc: 'Khung cửa sổ thư viện yên tĩnh với vệt mưa đêm xanh dịu.'
  },
  {
    id: 'scenery_dalat_pine',
    title: 'Rừng Thông Đà Lạt',
    accessType: 'premium',
    price: 0,
    icon: '🌲',
    isLight: false,
    previewBg: '#1D3412',
    accentColor: '#A7F3D0',
    markerBg: '#D1FAE5',
    cardClass: 'bg-[#1C3514] text-[#ECFDF5] border-[#A7F3D0]/55',
    subBoxClass: 'bg-[#27471C] text-[#D1FAE5] border-[#A7F3D0]/40',
    subBoxAltClass: 'bg-[#27471C] text-[#CECC93] border-[#A7F3D0]/40',
    titleColorClass: 'text-[#A7F3D0]',
    mutedTextClass: 'text-[#A7F3D0]/75',
    timerTextClass: 'text-[#FFFFFF]',
    accentTextClass: 'text-[#CECC93]',
    containerStyle: {
      backgroundColor: '#13260B',
      backgroundImage:
        'linear-gradient(160deg, rgba(112, 151, 63, 0.35) 0%, rgba(19, 38, 11, 0.95) 75%), radial-gradient(circle at 85% 15%, rgba(206, 204, 147, 0.24), transparent 45%)'
    },
    desc: 'Đặc quyền Premium: Sương sớm rừng thông xanh mát thư thái.'
  },
  {
    id: 'scenery-sky-window',
    title: 'Bàn Học Cạnh Cửa Sổ Mây Trôi',
    accessType: 'coin',
    isPremium: false,
    price: 199,
    icon: '☁️',
    isLight: true,
    previewBg: '#E0F2FE',
    accentColor: '#0284C7',
    markerBg: '#BAE6FD',
    cardClass: 'bg-[#FFFFFF] text-[#0C4A6E] border-[#0C4A6E]',
    subBoxClass: 'bg-[#BAE6FD]/60 text-[#0C4A6E] border-[#0C4A6E]',
    subBoxAltClass: 'bg-[#E0F2FE] text-[#0C4A6E] border-[#0C4A6E]',
    titleColorClass: 'text-[#0C4A6E]',
    mutedTextClass: 'text-[#0369A1]',
    timerTextClass: 'text-[#0C4A6E]',
    accentTextClass: 'text-[#0284C7]',
    containerStyle: {
      backgroundColor: '#E0F2FE',
      backgroundImage:
        'radial-gradient(circle at 20% 25%, rgba(255, 255, 255, 0.85) 0%, transparent 35%), radial-gradient(circle at 80% 70%, rgba(255, 255, 255, 0.75) 0%, transparent 40%)'
    },
    desc: 'Không gian bầu trời xanh nhạt thoáng đãng như đang ngồi cạnh cửa sổ máy bay.'
  },
  {
    id: 'scenery-saigon-sunset',
    title: 'Sân Thượng Hoàng Hôn Sài Gòn',
    accessType: 'coin',
    isPremium: false,
    price: 599,
    icon: '🌇',
    isLight: true,
    previewBg: '#FFEDD5',
    accentColor: '#EA580C',
    markerBg: '#FED7AA',
    cardClass: 'bg-[#FFF7ED] text-[#7C2D12] border-[#7C2D12]',
    subBoxClass: 'bg-[#FED7AA]/70 text-[#7C2D12] border-[#7C2D12]',
    subBoxAltClass: 'bg-[#FFEDD5] text-[#7C2D12] border-[#7C2D12]',
    titleColorClass: 'text-[#7C2D12]',
    mutedTextClass: 'text-[#9A3412]',
    timerTextClass: 'text-[#7C2D12]',
    accentTextClass: 'text-[#EA580C]',
    containerStyle: {
      backgroundColor: '#FFEDD5',
      backgroundImage:
        'linear-gradient(135deg, rgba(251, 146, 60, 0.25) 0%, rgba(254, 215, 170, 0.5) 100%)'
    },
    desc: 'Sắc cam chiều tà ấm áp chill nhẹ cho những buổi ôn bài cuối ngày.'
  },
  {
    id: 'scenery-space-cabin',
    title: 'Khoang Tàu Vũ Trụ Lofi',
    accessType: 'premium',
    isPremium: true,
    price: 0,
    icon: '🚀',
    isLight: false,
    previewBg: '#1E1B4B',
    accentColor: '#E879F9',
    markerBg: '#F3E8FF',
    cardClass: 'bg-[#252159] text-[#F3E8FF] border-[#C084FC]/60',
    subBoxClass: 'bg-[#312B73] text-[#F3E8FF] border-[#C084FC]/45',
    subBoxAltClass: 'bg-[#312B73] text-[#E9D5FF] border-[#C084FC]/45',
    titleColorClass: 'text-[#F3E8FF]',
    mutedTextClass: 'text-[#D8B4FE]',
    timerTextClass: 'text-[#FFFFFF]',
    accentTextClass: 'text-[#E879F9]',
    containerStyle: {
      backgroundColor: '#1E1B4B',
      backgroundImage:
        'radial-gradient(rgba(243, 232, 255, 0.22) 1.2px, transparent 1.2px), radial-gradient(circle at 80% 20%, rgba(192, 132, 252, 0.28), transparent 45%)',
      backgroundSize: '24px 24px, 100% 100%'
    },
    desc: 'Đặc quyền Premium: Không gian tĩnh lặng tuyệt đối giữa dải ngân hà.'
  },
  {
    id: 'scenery-matcha-zen',
    title: 'Phòng Trà Đạo Matcha',
    accessType: 'premium',
    isPremium: true,
    price: 0,
    icon: '🍵',
    isLight: true,
    previewBg: '#ECFCCB',
    accentColor: '#4D7C0F',
    markerBg: '#D9F99D',
    cardClass: 'bg-[#F7FEE7] text-[#1A2E05] border-[#1A2E05]',
    subBoxClass: 'bg-[#D9F99D]/70 text-[#1A2E05] border-[#1A2E05]',
    subBoxAltClass: 'bg-[#ECFCCB] text-[#1A2E05] border-[#1A2E05]',
    titleColorClass: 'text-[#1A2E05]',
    mutedTextClass: 'text-[#365314]',
    timerTextClass: 'text-[#1A2E05]',
    accentTextClass: 'text-[#4D7C0F]',
    containerStyle: {
      backgroundColor: '#ECFCCB',
      backgroundImage:
        'linear-gradient(to right, rgba(26, 46, 5, 0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(26, 46, 5, 0.06) 1px, transparent 1px)',
      backgroundSize: '24px 24px'
    },
    desc: 'Đặc quyền Premium: Sắc xanh trà Nhật Bản thanh tịnh giúp giữ tâm trí bình tĩnh.'
  },

    {
    id: 'scenery-noel-fireplace',
    title: 'Lò Sưởi Ấm Áp Đêm Đông 🎅',
    accessType: 'coin',
    isNoelLimited: true,
    price: 50,
    icon: '🎄',
    isLight: false,
    previewBg: '#451A03',
    accentColor: '#FBBF24',
    markerBg: '#FEF08A',
    cardClass: 'bg-[#3B170A] text-[#FFFBEB] border-[#F59E0B]/70',
    subBoxClass: 'bg-[#542210] text-[#FDE68A] border-[#F59E0B]/45',
    subBoxAltClass: 'bg-[#7F1D1D] text-[#FECACA] border-[#F87171]/50',
    titleColorClass: 'text-[#FDE68A]',
    mutedTextClass: 'text-[#FCD34D]/80',
    timerTextClass: 'text-[#FFFFFF]',
    accentTextClass: 'text-[#FB7185]',
    containerStyle: {
      backgroundColor: '#290E05',
      backgroundImage:
        'radial-gradient(circle at 50% 85%, rgba(245, 158, 11, 0.35) 0%, rgba(185, 28, 28, 0.22) 45%, transparent 75%), radial-gradient(rgba(255, 255, 255, 0.16) 1.5px, transparent 1.5px)',
      backgroundSize: '100% 100%, 26px 26px'
    },
    desc: '🎄 LIMITED NOEL: Ánh lửa lò sưởi bập bùng ấm cúng giữa đêm tuyết rơi.'
  }
];

// MULTIPLE WINDING SVG ROUTE SHAPES (RANDOMIZED PER TRIP FOR FREE & PREMIUM)
const WINDING_ROUTE_SHAPES = [
  {
    id: 'route_classic_s',
    d: 'M 75 138 C 180 45, 265 152, 340 96 C 415 40, 500 148, 605 64',
    start: { x: 75, y: 138 },
    end: { x: 605, y: 64 },
    stops: [{ x: 340, y: 96 }, { x: 495, y: 86 }]
  },
  {
    id: 'route_highland_pass',
    d: 'M 75 74 C 165 150, 250 42, 340 120 C 430 155, 505 44, 605 116',
    start: { x: 75, y: 74 },
    end: { x: 605, y: 116 },
    stops: [{ x: 290, y: 94 }, { x: 475, y: 92 }]
  },
  {
    id: 'route_coastal_loop',
    d: 'M 75 140 C 145 68, 255 52, 305 112 C 355 158, 475 135, 520 72 C 550 40, 580 54, 605 86',
    start: { x: 75, y: 140 },
    end: { x: 605, y: 86 },
    stops: [{ x: 305, y: 112 }, { x: 520, y: 72 }]
  },
  {
    id: 'route_mekong_zigzag',
    d: 'M 75 104 C 165 42, 235 150, 315 84 C 395 34, 465 150, 540 90 C 570 60, 588 68, 605 54',
    start: { x: 75, y: 104 },
    end: { x: 605, y: 54 },
    stops: [{ x: 315, y: 84 }, { x: 540, y: 90 }]
  },
  {
    id: 'route_central_heritage',
    d: 'M 75 58 C 200 58, 195 144, 340 138 C 480 132, 440 52, 605 62',
    start: { x: 75, y: 58 },
    end: { x: 605, y: 62 },
    stops: [{ x: 250, y: 115 }, { x: 485, y: 80 }]
  }
];

// PRESET GROUP BANNERS FOR PREMIUM CUSTOMIZATION
const GROUP_BANNER_PRESETS = [
  { id: 'banner_phuot', name: 'Đoàn Phượt Xuyên Việt 🚩', bg: 'bg-gradient-to-r from-red-500 to-amber-500', icon: '🏕️' },
  { id: 'banner_study', name: 'Góc Học Tập Trực Tuyến 📖', bg: 'bg-gradient-to-r from-emerald-600 to-teal-500', icon: '💻' },
  { id: 'banner_chill', name: 'Chuyến Lofi Chill Đêm ☕', bg: 'bg-gradient-to-r from-indigo-700 to-purple-600', icon: '🌙' },
  { id: 'banner_tet', name: 'Hội Sĩ Tử Thi Đấu 🏆', bg: 'bg-gradient-to-r from-pink-600 to-rose-500', icon: '✨' }
];

// SIMULATED GROUP ROOMS
const PUBLIC_ROOMS = [
  {
    code: 'CMTG-9912',
    name: 'Đoàn Phượt Sài Gòn ➔ Đà Nẵng 🚀',
    host: 'MinhTris_GenZ',
    hostAvatar: '👨‍🎓',
    hostIsPremium: true,
    customBannerId: 'banner_phuot',
    start: 'TP. Hồ Chí Minh',
    end: 'Đà Nẵng',
    vehicleTypeId: 'car4',
    selectedSkinId: 'vios_red',
    studyTime: 45,
    breaks: 1,
    breakTime: 5,
    members: [
      { name: 'MinhTris_GenZ', ready: true, isHost: true },
      { name: 'HoangLong99', ready: true, isHost: false },
      { name: 'ThuThao_Art', ready: true, isHost: false }
    ],
    maxCapacity: 4,
    status: 'waiting'
  },
  {
    code: 'CMTG-7731',
    name: 'Xe Máy Đôi Hà Nội ➔ Hải Phòng 🛵',
    host: 'DucAnh_Study',
    hostAvatar: '👩‍🏫',
    hostIsPremium: false,
    customBannerId: 'banner_chill',
    start: 'Hà Nội',
    end: 'Hải Phòng',
    vehicleTypeId: 'motorbike',
    selectedSkinId: 'cub_classic',
    studyTime: 25,
    breaks: 1,
    breakTime: 5,
    members: [
      { name: 'DucAnh_Study', ready: true, isHost: true }
    ],
    maxCapacity: 2,
    status: 'waiting'
  },
  {
    code: 'CMTG-1616',
    name: 'Chuyến Minibus 16C Xuyên Việt 🚐',
    host: 'LopTruong_GenZ',
    hostAvatar: '🎓',
    hostIsPremium: true,
    customBannerId: 'banner_tet',
    start: 'Hà Nội',
    end: 'Cần Thơ',
    vehicleTypeId: 'car16',
    selectedSkinId: 'transit_silver',
    studyTime: 60,
    breaks: 2,
    breakTime: 10,
    members: [
      { name: 'LopTruong_GenZ', ready: true, isHost: true },
      { name: 'BichNgo', ready: true, isHost: false },
      { name: 'TuanKiet', ready: true, isHost: false },
      { name: 'LanAnh', ready: true, isHost: false },
      { name: 'QuocBao', ready: true, isHost: false }
    ],
    maxCapacity: 16,
    status: 'waiting'
  }
];

// ==========================================
// MAIN APP COMPONENT
// ==========================================
export default function App() {
  // Inject Google Fonts dynamically (Vietnamese condensed display fonts + Be Vietnam Pro)
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;0,800;0,900;1,400;1,700&family=Big+Shoulders+Display:wght@700;800;900&family=Oswald:wght@600;700&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      try { document.head.removeChild(link); } catch (e) {}
    };
  }, []);

  // Navigation state
  const [currentTab, setCurrentTab] = useState('home'); // 'home' | 'shop' | 'profile'
  const [activeScreen, setActiveScreen] = useState('main'); // 'main' | 'mode_select' | 'group_lobby' | 'setup' | 'confirmation' | 'study' | 'completion'
  const [isAtTop, setIsAtTop] = useState(true);

  // Track scroll position so Marquee only renders at the very top of homepage
  useEffect(() => {
    const handleScroll = () => {
      setIsAtTop(window.scrollY <= 5);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Automatically reset scroll position to top when switching tabs or screens
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setIsAtTop(true);
  }, [currentTab, activeScreen]);

  // Ref for smooth scrolling to Trip Start section
  const startTripSectionRef = useRef(null);
  const [scrollToTripStartPending, setScrollToTripStartPending] = useState(false);

  useEffect(() => {
    if (scrollToTripStartPending && currentTab === 'home' && activeScreen === 'main') {
      const timer = setTimeout(() => {
        if (startTripSectionRef.current) {
          startTripSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
        setScrollToTripStartPending(false);
      }, 80);
      return () => clearTimeout(timer);
    }
  }, [scrollToTripStartPending, currentTab, activeScreen]);

  // User State
  const [user, setUser] = useState({
    id: null,
    isLoggedIn: false,
    name: 'Học Viên Thời Gian',
    email: 'hocvien@comaythoigian.vn',
    avatar: 'time_traveler',
    coins: 0,
    streak: 0,
    maxStreak: 0,
    isPremium: false,
    premiumExpiry: null
  });

  // Auth Modal
  const [showAuthModal, setShowAuthModal] = useState(false);

  // === TỰ ĐỘNG MỞ KHUNG ĐẶT LẠI MẬT KHẨU KHI BẤM LINK TỪ EMAIL ===
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setShowResetPasswordModal(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleUpdateNewPassword = async (e) => {
    e.preventDefault();
    if (!newPasswordInput || newPasswordInput.length < 6) {
      showToast('Mật khẩu mới cần ít nhất 6 ký tự!');
      return;
    }
    setIsUpdatingPassword(true);
    const { error } = await supabase.auth.updateUser({ password: newPasswordInput });
    setIsUpdatingPassword(false);
    if (error) {
      showToast('❌ Lỗi đổi mật khẩu: ' + error.message);
    } else {
      showToast('🎉 Đổi mật khẩu thành công! Bạn đã đăng nhập.');
      setShowResetPasswordModal(false);
      setNewPasswordInput('');
    }
  };

  const [authModalInitialTab, setAuthModalInitialTab] = useState('login');
  const [pendingAction, setPendingAction] = useState(null);

  // Inventory: Owned Skins, Map Themes & Study Sceneries
  const [ownedItems, setOwnedItems] = useState(['cub_classic', 'wave_red', 'vios_red', 'theme_default', 'scenery_white_minimal', 'scenery_minimal']);
  const [unlockedBadges, setUnlockedBadges] = useState(['Hà Nội', 'TP. Hồ Chí Minh', 'Đà Nẵng', 'Đồng Nai', 'Lâm Đồng']);
  const [tripHistory, setTripHistory] = useState([
    {
      id: 'trip-101',
      date: '2026-11-21',
      start: 'Hà Nội',
      end: 'Hải Phòng',
      duration: 25,
      vehicle: 'Xe máy — Cub 50cc Red Classic',
      coinsEarned: 45,
      mode: 'Cá nhân (Xe máy)'
    },
    {
      id: 'trip-102',
      date: '2026-11-23',
      start: 'TP. Hồ Chí Minh',
      end: 'Đồng Nai',
      duration: 45,
      vehicle: 'Ô tô 4 chỗ — Sedan Vios Đỏ Thắm',
      coinsEarned: 75,
      mode: 'Nhóm (3 người)'
    }
  ]);

    const fetchUserDataFromSupabase = async (authUser) => {
    if (!authUser) return;
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (profile) {
      setUser({
        id: profile.id,
        isLoggedIn: true,
        name: profile.name,
        email: profile.email,
        avatar: 'time_traveler',
        coins: profile.coins ?? 0,
        streak: profile.streak ?? 0,
        maxStreak: profile.max_streak ?? 0,
        isPremium: profile.is_premium ?? false,
        premiumExpiry: null
      });
      if (Array.isArray(profile.owned_items)) setOwnedItems(profile.owned_items);
      if (Array.isArray(profile.unlocked_badges)) setUnlockedBadges(profile.unlocked_badges);
    }

    const { data: historyRows } = await supabase
      .from('study_history')
      .select('*')
      .eq('user_id', authUser.id)
      .order('created_at', { ascending: false });

    if (historyRows) {
      const getLocalDateStr = (d) =>
        new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(d);

      const formattedHistory = historyRows.map((h) => ({
        id: h.id,
        date: h.created_at ? getLocalDateStr(new Date(h.created_at)) : '',
        start: h.start_province,
        end: h.end_province,
        duration: h.duration,
        vehicle: h.vehicle,
        coinsEarned: h.coins_earned,
        mode: h.mode
      }));
      setTripHistory(formattedHistory);

      const todayStr = getLocalDateStr(new Date());
      const yesterdayStr = getLocalDateStr(new Date(Date.now() - 86400000));
      const lastSuccessDate = formattedHistory.find((h) => (h.coinsEarned ?? 0) > 0)?.date;

      if (!lastSuccessDate || (lastSuccessDate !== todayStr && lastSuccessDate !== yesterdayStr)) {
        setUser((prev) => ({ ...prev, streak: 0 }));
        if (profile && (profile.streak ?? 0) > 0) {
          supabase.from('profiles').update({ streak: 0 }).eq('id', authUser.id).then();
        }
      }
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) fetchUserDataFromSupabase(session.user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) fetchUserDataFromSupabase(session.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Trip Setup Configuration
  const [tripMode, setTripMode] = useState('solo'); // 'solo' | 'group'
  const [startProvince, setStartProvince] = useState('TP. Hồ Chí Minh');
  const [endProvince, setEndProvince] = useState('Đồng Nai');
  
  // VEHICLE SELECTOR STATE
  const [selectedVehicleTypeId, setSelectedVehicleTypeId] = useState('motorbike');
  const [selectedSkinId, setSelectedSkinId] = useState('cub_classic');
  // MAP THEME & STUDY SCENERY SELECTION STATE
  const [selectedMapThemeId, setSelectedMapThemeId] = useState('theme_default');
  const [selectedSceneryId, setSelectedSceneryId] = useState('scenery_white_minimal');
  const [routeShapeIndex, setRouteShapeIndex] = useState(0);

  // STUDY TIME CONFIG
  const [studyDurationMins, setStudyDurationMins] = useState(25);
  const [breaksCount, setBreaksCount] = useState(1);
  const [breakDurationMins, setBreakDurationMins] = useState(5);
  const [strictFocusMode, setStrictFocusMode] = useState(false);
  const [pausedByInfo, setPausedByInfo] = useState(null); // { id, name }

  // GROUP MODE SPECIFIC STATE
  const [groupRoom, setGroupRoom] = useState(null);
    useEffect(() => {
    if (tripMode !== 'group' || !groupRoom?.code) return;

    const refreshMembers = async () => {
      const { data } = await supabase
        .from('room_members')
        .select('*')
        .eq('room_code', groupRoom.code)
        .order('joined_at', { ascending: true });
      if (data) {
        setGroupRoom((prev) =>
          prev
            ? { ...prev, members: data.map((m) => ({ id: m.user_id, name: m.user_name, isHost: m.is_host })) }
            : prev
        );
      }
    };

    const channel = supabase
      .channel(`room-${groupRoom.code}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'room_members', filter: `room_code=eq.${groupRoom.code}` },
        (payload) => {
          if (payload.eventType === 'DELETE') {
            const leftName = payload.old?.user_name || 'Một thành viên';
            const leftUserId = payload.old?.user_id;
            if (leftUserId && leftUserId !== user.id) {
              showToast(`🚪 ${leftName} đã kết thúc chuyến đi sớm và xuống xe!`);
            }
            if (leftUserId) {
              setGroupRoom((prev) =>
                prev
                  ? { ...prev, members: prev.members.filter((m) => m.id !== leftUserId) }
                  : prev
              );
            }
          }
          refreshMembers();
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `code=eq.${groupRoom.code}` },
        (payload) => {
          const updated = payload.new;
          if (updated.status === 'running' && activeScreen === 'waiting_lobby') {
            startTripSession(updated.started_at);
            showToast('🚀 Trưởng đoàn đã nổ máy! Cả xe cùng xuất phát!');
          } else if (updated.status === 'paused' && activeScreen === 'study') {
            setIsTimerRunning(false);
            if (updated.paused_by_id) {
              setPausedByInfo({ id: updated.paused_by_id, name: updated.paused_by_name || 'Một thành viên' });
            }
            playTripSound('pause');
            showToast(`⏸ ${updated.paused_by_name || 'Một thành viên'} vừa tạm dừng chuyến xe!`);
            } else if (updated.status === 'running' && activeScreen === 'study') {
            setIsTimerRunning(true);
            setPausedByInfo(null);
            playTripSound('unpause');
            showToast('▶️ Chuyến xe tiếp tục lăn bánh!');
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [tripMode, groupRoom?.code, activeScreen]);

    // Tự động đọc mã phòng từ Link Mời (?room=CMTG-xxxx) khi mở web
  useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const urlCode = params.get('room');
  if (urlCode) {
    sessionStorage.setItem('pending_room_code', urlCode.trim().toUpperCase());
    window.history.replaceState({}, '', window.location.pathname);
  }

  const cleanCode = sessionStorage.getItem('pending_room_code');
  if (!cleanCode) return;

  if (!user.isLoggedIn || !user.id) {
    setShowAuthModal(true);
    showToast(`🎟️ Bạn được mời vào phòng ${cleanCode}! Hãy đăng nhập hoặc tạo tài khoản để lên xe nhé.`);
    return;
  }

  sessionStorage.removeItem('pending_room_code');


    // Nếu đã đăng nhập rồi thì tự động đưa vào phòng luôn
    (async () => {
      const { data: roomData } = await supabase
        .from('rooms')
        .select('*')
        .eq('code', cleanCode)
        .single();

      if (!roomData || roomData.status !== 'waiting') {
        showToast('⚠️ Phòng mời không tồn tại hoặc xe đã xuất phát rồi!');
        return;
      }

      const { data: currentMembers } = await supabase
        .from('room_members')
        .select('*')
        .eq('room_code', cleanCode);

      const memberList = currentMembers || [];
      const alreadyIn = memberList.some((m) => m.user_id === user.id);

      if (!alreadyIn && memberList.length >= roomData.max_capacity) {
        showToast('🚫 Xe đã đủ ghế ngồi!');
        return;
      }

      if (!alreadyIn) {
        await supabase.from('room_members').insert({
          room_code: cleanCode,
          user_id: user.id,
          user_name: user.name,
          is_host: false
        });
      }

      const updatedMembers = alreadyIn
        ? memberList.map((m) => ({ id: m.user_id, name: m.user_name, isHost: m.is_host }))
        : [
            ...memberList.map((m) => ({ id: m.user_id, name: m.user_name, isHost: m.is_host })),
            { id: user.id, name: user.name, isHost: false }
          ];

      setTripMode('group');
      setSelectedVehicleTypeId(roomData.vehicle_type_id);
      setSelectedSkinId(roomData.selected_skin_id);
      setSelectedMapThemeId(roomData.map_theme_id);
      setSelectedSceneryId(roomData.scenery_id);
      setStartProvince(roomData.start_province);
      setEndProvince(roomData.end_province);
      setStudyDurationMins(roomData.study_time);
      setBreaksCount(roomData.breaks_count ?? 0);
      setBreakDurationMins(roomData.break_time ?? 5);
      setStrictFocusMode(Boolean(roomData.strict_focus_mode));

      setGroupRoom({
        code: roomData.code,
        name: roomData.name,
        hostId: roomData.host_id,
        maxCapacity: roomData.max_capacity,
        vehicleTypeId: roomData.vehicle_type_id,
        selectedSkinId: roomData.selected_skin_id,
        mapThemeId: roomData.map_theme_id,
        sceneryId: roomData.scenery_id,
        start: roomData.start_province,
        end: roomData.end_province,
        studyTime: roomData.study_time,
        breaksCount: roomData.breaks_count,
        breakTime: roomData.break_time,
        members: updatedMembers
      });

      setActiveScreen('waiting_lobby');
      showToast(`🎉 Đã tự động lên xe vào phòng ${cleanCode}!`);
    })();
  }, [user.isLoggedIn, user.id]);


  // Timer State
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerPhase, setTimerPhase] = useState('study'); // 'study' | 'break'
  const lastPhaseRef = useRef('study');
  const [studySecondsElapsed, setStudySecondsElapsed] = useState(0);
  const [totalStudySeconds, setTotalStudySeconds] = useState(25 * 60);
    const [tripStartedAt, setTripStartedAt] = useState(null);
      const pausedAtRef = useRef(null);

  useEffect(() => {
    if (activeScreen !== 'study') {
      pausedAtRef.current = null;
      return;
    }
    if (!isTimerRunning) {
      if (!pausedAtRef.current) {
        pausedAtRef.current = Date.now();
      }
    } else if (pausedAtRef.current) {
      const pausedDuration = Date.now() - pausedAtRef.current;
      pausedAtRef.current = null;
      setTripStartedAt((prev) => (prev ? prev + pausedDuration : prev));
    }
  }, [isTimerRunning, activeScreen]);
  const [breakSecondsRemaining, setBreakSecondsRemaining] = useState(0);
  const [completedBreaks, setCompletedBreaks] = useState(0);

  // Modals
  const [insufficientCoinModal, setInsufficientCoinModal] = useState({ show: false, item: null });
  const [showTopUpModal, setShowTopUpModal] = useState(false);
  const [showPremiumModal, setShowPremiumModal] = useState(false);
    // === THANH TOÁN VIETQR TỰ ĐỘNG QUA SEPAY (OCB - 830710) ===
  const [activePaymentOrder, setActivePaymentOrder] = useState(null); // { orderCode, amountVnd, packageType, coinsAmount, title }
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
    // === ƯU ĐÃI RA MẮT: 20 NGƯỜI ĐẦU TIÊN GIÁ 20.000Đ (SAU ĐÓ VỀ 49.000Đ) ===
  const PROMO_LIMIT = 20;
  const PROMO_PRICE_VND = 20000;
  const REGULAR_PRICE_VND = 49000;
  const [premiumSoldCount, setPremiumSoldCount] = useState(0);

  const fetchPremiumSoldCount = async () => {
    const { data: soldCount, error } = await supabase.rpc('get_premium_sold_count');
    if (!error && typeof soldCount === 'number') {
      setPremiumSoldCount(soldCount);
    }
  };

  useEffect(() => {
    fetchPremiumSoldCount();
  }, [activePaymentOrder]);

  const remainingPromoSlots = Math.max(0, PROMO_LIMIT - premiumSoldCount);
  const currentPremiumPrice = remainingPromoSlots > 0 ? PROMO_PRICE_VND : REGULAR_PRICE_VND;

    // Hàm tự sinh chuỗi chuẩn VietQR EMVCo cho Ngân hàng OCB (BIN: 970448)
  const buildVietQRString = ({ bankBin = '970448', accountNo, amount, addInfo }) => {
    const f = (id, val) => id + String(val.length).padStart(2, '0') + val;
    const merchantAcc = f('00', 'A000000727') + f('01', f('00', bankBin) + f('01', String(accountNo))) + f('02', 'QRIBFTTA');
    const additional = f('08', String(addInfo));
    const raw =
      f('00', '01') +
      f('01', '12') +
      f('38', merchantAcc) +
      f('53', '704') +
      f('54', String(amount)) +
      f('58', 'VN') +
      f('62', additional) +
      '6304';

    // Tính mã kiểm tra CRC16-CCITT chuẩn VietQR
    let crc = 0xffff;
    for (let i = 0; i < raw.length; i++) {
      crc ^= raw.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) {
        crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
      }
    }
    return raw + crc.toString(16).toUpperCase().padStart(4, '0');
  };

  const startVietQRPayment = async ({ packageType, amountVnd, coinsAmount = 0, title }) => {
    if (!user.isLoggedIn || !user.id) {
      setShowAuthModal(true);
      showToast('Vui lòng đăng nhập trước khi thanh toán!');
      return;
    }
    setIsCreatingOrder(true);
    const amountK = Math.round(amountVnd / 1000) + 'K';
    const prefix = packageType === 'premium' ? `PRE${amountK}` : `XU${amountK}`;
    const randomOrderCode = prefix + Math.floor(1000 + Math.random() * 9000);

    const { error } = await supabase.from('orders').insert({
      order_code: randomOrderCode,
      user_id: user.id,
      package_type: packageType,
      amount_vnd: amountVnd,
      coins_amount: coinsAmount,
      status: 'pending'
    });

    setIsCreatingOrder(false);
    if (error) {
      showToast('❌ Không tạo được mã thanh toán: ' + error.message);
      return;
    }

    setShowTopUpModal(false);
    setShowPremiumModal(false);
    setActivePaymentOrder({
      orderCode: randomOrderCode,
      amountVnd,
      packageType,
      coinsAmount,
      title
    });
  };

  // Lắng nghe Realtime khi SePay Webhook đổi trạng thái đơn hàng thành 'paid'
  useEffect(() => {
    if (!activePaymentOrder?.orderCode || !user.id) return;

    const channel = supabase
      .channel(`order-${activePaymentOrder.orderCode}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `order_code=eq.${activePaymentOrder.orderCode}`
        },
        async (payload) => {
          if (payload.new?.status === 'paid') {
            playTripSound('finish');
            if (activePaymentOrder.packageType === 'coins') {
              showToast(`🎉 Thanh toán thành công! Đã cộng +${activePaymentOrder.coinsAmount} Xu!`);
            } else {
              showToast('👑 Thanh toán thành công! Đã kích hoạt gói VIP Premium 1 năm!');
            }
            setActivePaymentOrder(null);
            // Tải lại số dư Xu & danh sách vật phẩm mới nhất từ Supabase
            const { data: { user: authUser } } = await supabase.auth.getUser();
            if (authUser) await fetchUserDataFromSupabase(authUser);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activePaymentOrder?.orderCode, user.id]);

  const [showEarlyEndModal, setShowEarlyEndModal] = useState(false);
  const [completedTripSummary, setCompletedTripSummary] = useState(null);
  const [viewHistoryPostcard, setViewHistoryPostcard] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  // Bộ phát âm thanh thông báo Trạm Nghỉ & Cán Đích (Web Audio API - không cần file MP3)
  // Bộ phát âm thanh thông báo (Tăng âm lượng + 4 giai điệu phân biệt rõ ràng)
  const playTripSound = (type) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;

      const playTone = (freq, startOffset, duration, wave = 'triangle', peakGain = 0.48) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = wave;
        osc.frequency.setValueAtTime(freq, now + startOffset);
        gain.gain.setValueAtTime(0.001, now + startOffset);
        gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + startOffset);
        osc.stop(now + startOffset + duration + 0.03);
      };

      if (type === 'break') {
        // 1. Vào trạm nghỉ: Tiếng chuông hạ tông êm dịu ("Ting - Toong": Mi5 -> Đô5)
        playTone(659.25, 0, 0.45, 'triangle', 0.5);
        playTone(523.25, 0.25, 0.65, 'triangle', 0.5);
      } else if (type === 'resume_study') {
        // 2. Hết giờ nghỉ, quay lại học: Tiếng chuông nâng tông thúc giục ("Toong - Ting!": Đô5 -> Sol5)
        playTone(523.25, 0, 0.3, 'triangle', 0.52);
        playTone(783.99, 0.22, 0.55, 'triangle', 0.55);
      } else if (type === 'pause') {
        // 3. Tạm dừng (Học nhóm / Cá nhân): Tiếng vang trầm xuống (La4 -> Rê4 ngân vang)
        playTone(440.0, 0, 0.5, 'sine', 0.55);
        playTone(293.66, 0.22, 1.1, 'sine', 0.55);
      } else if (type === 'unpause') {
        // 4. Mở tạm dừng / Tiếp tục chạy: Tiếng vang bay lên (Rê4 -> La4 -> Rê5 ngân vang)
        playTone(293.66, 0, 0.35, 'sine', 0.5);
        playTone(440.0, 0.16, 0.45, 'sine', 0.52);
        playTone(587.33, 0.32, 0.95, 'sine', 0.55);
      } else if (type === 'finish') {
        // 5. Cán đích hoàn thành: Hợp âm chiến thắng rộn ràng (Đô5 - Mi5 - Sol5 - Đô6)
        playTone(523.25, 0, 0.22, 'triangle', 0.5);
        playTone(659.25, 0.15, 0.22, 'triangle', 0.5);
        playTone(783.99, 0.3, 0.26, 'triangle', 0.52);
        playTone(1046.5, 0.46, 0.85, 'triangle', 0.58);
      }
    } catch (e) {}
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? '' : prev));
    }, 3200);
  };

  const requireAuth = (actionFn) => {
    if (user.isLoggedIn) {
      actionFn();
    } else {
      setPendingAction(() => actionFn);
      setAuthModalInitialTab('login');
      setShowAuthModal(true);
    }
  };

  // Switch vehicle type & automatically pick the first unlocked/default skin of that vehicle type
  const handleSelectVehicleType = (typeId) => {
    const targetType = VEHICLE_TYPES.find(t => t.id === typeId);
    if (targetType?.requiresPremium && !user.isPremium) {
      showToast(`👑 ${targetType.name} yêu cầu gói Premium (49.000đ/năm)!`);
      return;
    }
    setSelectedVehicleTypeId(typeId);
    const skinsInType = VEHICLE_SKINS_DATA.filter(s => s.typeId === typeId);
    if (skinsInType.length > 0) {
      const defaultSkin =
        skinsInType.find(s => s.accessType === 'free') ||
        skinsInType.find(s => ownedItems.includes(s.id) || (s.accessType === 'premium' || user.isPremium)) ||
        skinsInType[0];
      setSelectedSkinId(defaultSkin.id);
    }
  };

  const handleLoginSuccess = async ({ mode = 'login', name, email, password }) => {
    const cleanEmail = email.trim();
    const cleanName = (name && name.trim()) ? name.trim() : cleanEmail.split('@')[0];

    if (mode === 'register') {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: { data: { name: cleanName } }
      });
      if (error) {
        showToast(`❌ Lỗi đăng ký: ${error.message}`);
        return;
      }
      if (data?.user) await fetchUserDataFromSupabase(data.user);
      setShowAuthModal(false);
      showToast(`🎉 Tạo tài khoản ${cleanName} thành công! Chào mừng bạn lên xe!`);
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password
      });
      if (error) {
        showToast('❌ Sai email hoặc mật khẩu! Vui lòng kiểm tra lại.');
        return;
      }
      if (data?.user) await fetchUserDataFromSupabase(data.user);
      setShowAuthModal(false);
      showToast('🚀 Đăng nhập thành công! Chào mừng trở lại!');
    }

    if (pendingAction) {
      pendingAction();
      setPendingAction(null);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser({
      id: null,
      isLoggedIn: false,
      name: 'Học Viên Thời Gian',
      email: '',
      avatar: 'time_traveler',
      coins: 0,
      streak: 0,
      maxStreak: 0,
      isPremium: false,
      premiumExpiry: null
    });
    setOwnedItems(['cub_classic', 'wave_red', 'vios_red', 'theme_default', 'scenery_white_minimal', 'scenery_minimal']);
    setUnlockedBadges([]);
    setTripHistory([]);
    setActiveScreen('main');
    setCurrentTab('home');
    showToast('Đã đăng xuất tài khoản.');
  };

  // Activate Premium & automatically unlock 100% of items
  const handleActivatePremium = () => {
    const allIds = [
      ...VEHICLE_SKINS_DATA.map(s => s.id),
      ...MAP_THEMES.map(m => m.id),
      ...STUDY_SCENERIES.map(sc => sc.id)
    ];
    setUser(prev => ({
      ...prev,
      isPremium: true,
      premiumExpiry: '2027-11-25'
    }));
    setOwnedItems(prev => Array.from(new Set([...prev, ...allIds])));
    setShowPremiumModal(false);
    showToast('👑 Đã kích hoạt Premium (49.000đ/năm) & mở khóa 100% vật phẩm!');
  };

  const activeSkinObj = useMemo(() => {
    return VEHICLE_SKINS_DATA.find(s => s.id === selectedSkinId) || VEHICLE_SKINS_DATA[0];
  }, [selectedSkinId]);

  const activeTypeObj = useMemo(() => {
    return VEHICLE_TYPES.find(t => t.id === selectedVehicleTypeId) || VEHICLE_TYPES[0];
  }, [selectedVehicleTypeId]);

  const activeMapThemeObj = useMemo(() => {
    return MAP_THEMES.find(t => t.id === selectedMapThemeId) || MAP_THEMES[0];
  }, [selectedMapThemeId]);

  const activeSceneryObj = useMemo(() => {
    return STUDY_SCENERIES.find(sc => sc.id === selectedSceneryId) || STUDY_SCENERIES[0];
  }, [selectedSceneryId]);

  // Effective visuals during group trip (prioritize host's groupRoom config so members share VIP perks)
  const effectiveGroupTypeObj = useMemo(() => {
    if (tripMode === 'group' && groupRoom?.vehicleTypeId) {
      return VEHICLE_TYPES.find(t => t.id === groupRoom.vehicleTypeId) || activeTypeObj;
    }
    return activeTypeObj;
  }, [tripMode, groupRoom, activeTypeObj]);

  const effectiveGroupSkinObj = useMemo(() => {
    if (tripMode === 'group' && groupRoom?.selectedSkinId) {
      return VEHICLE_SKINS_DATA.find(s => s.id === groupRoom.selectedSkinId) || activeSkinObj;
    }
    return activeSkinObj;
  }, [tripMode, groupRoom, activeSkinObj]);

  const effectiveGroupMapThemeObj = useMemo(() => {
    if (tripMode === 'group' && groupRoom?.mapThemeId) {
      return MAP_THEMES.find(m => m.id === groupRoom.mapThemeId) || activeMapThemeObj;
    }
    return activeMapThemeObj;
  }, [tripMode, groupRoom, activeMapThemeObj]);

  const effectiveGroupSceneryObj = useMemo(() => {
    if (tripMode === 'group' && groupRoom?.sceneryId) {
      return STUDY_SCENERIES.find(sc => sc.id === groupRoom.sceneryId) || activeSceneryObj;
    }
    return activeSceneryObj;
  }, [tripMode, groupRoom, activeSceneryObj]);

  const totalJourneyTimeMins = useMemo(() => {
    return Number(studyDurationMins) + (Number(breaksCount) * Number(breakDurationMins));
  }, [studyDurationMins, breaksCount, breakDurationMins]);

  // Timer loop (Đồng bộ tuyệt đối theo mốc thời gian thực Date.now() - tripStartedAt)
  useEffect(() => {
    if (!isTimerRunning || activeScreen !== 'study') return;

    const totalBreakPerStop = (Number(breakDurationMins) || 5) * 60;
    const totalBreaksNum = Number(breaksCount) || 0;
    const totalSegments = totalBreaksNum + 1;
    const segmentStudySecs = totalStudySeconds / totalSegments;

    const syncClock = () => {
      if (!tripStartedAt) return;
      const totalElapsedRealSecs = Math.max(0, Math.floor((Date.now() - tripStartedAt) / 1000));

      let accTotal = 0;
      let accStudy = 0;

      for (let seg = 0; seg < totalSegments; seg++) {
        const thisSegStudy = Math.round(segmentStudySecs * (seg + 1)) - Math.round(segmentStudySecs * seg);

        // Đang trong chặng học thứ seg
        if (totalElapsedRealSecs < accTotal + thisSegStudy) {
          const currentStudy = accStudy + (totalElapsedRealSecs - accTotal);
          if (lastPhaseRef.current !== 'study') {
            lastPhaseRef.current = 'study';
            setTimerPhase('study');
            playTripSound('resume_study');
            showToast('⏰ Hết giờ nghỉ trạm! Xe tiếp tục lăn bánh nhé!');
          }

          setCompletedBreaks(seg);
          setStudySecondsElapsed(currentStudy);
          return;
        }

        accTotal += thisSegStudy;
        accStudy += thisSegStudy;

        // Nếu có trạm nghỉ sau chặng này
        if (seg < totalBreaksNum) {
          if (totalElapsedRealSecs < accTotal + totalBreakPerStop) {
            const breakPassed = totalElapsedRealSecs - accTotal;
            const breakLeft = Math.max(0, totalBreakPerStop - breakPassed);
            if (lastPhaseRef.current !== 'break') {
              lastPhaseRef.current = 'break';
              setTimerPhase('break');
              playTripSound('break');
              showToast(`🔔 Hoàn thành chặng ${seg + 1}/${totalSegments}! Nghỉ trạm ${breakDurationMins} phút.`);
            }
            setCompletedBreaks(seg);
            setStudySecondsElapsed(accStudy);
            setBreakSecondsRemaining(breakLeft);
            return;
          }
          accTotal += totalBreakPerStop;
        }
      }

      // Đã đi hết toàn bộ chặng học và nghỉ -> Cán đích!
      setStudySecondsElapsed(totalStudySeconds);
      finishTripSession(totalStudySeconds);
    };

    syncClock();
    const interval = setInterval(syncClock, 500);
    return () => clearInterval(interval);
  }, [isTimerRunning, activeScreen, tripStartedAt, totalStudySeconds, breaksCount, breakDurationMins]);

  const startTripSession = (serverStartedAt = null) => {
    if (tripMode === 'solo') setGroupRoom(null);
    const startMs = serverStartedAt ? new Date(serverStartedAt).getTime() : Date.now();
    setTripStartedAt(startMs);
    pausedAtRef.current = null;
    setTotalStudySeconds(studyDurationMins * 60);
    setStudySecondsElapsed(0);
    setCompletedBreaks(0);
    setTimerPhase('study');
    lastPhaseRef.current = 'study';
    setIsTimerRunning(true);
    setPausedByInfo(null);
    setActiveScreen('study');
    if (strictFocusMode) {
      try {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen().catch(() => {});
        }
      } catch (e) {}
    }
    showToast('🚀 Hành trình bắt đầu! Chúc bạn giữ vững tập trung.');
  };

  const handleProceedToConfirmation = () => {
    const randomIdx = Math.floor(Math.random() * WINDING_ROUTE_SHAPES.length);
    setRouteShapeIndex(randomIdx);
    setActiveScreen('confirmation');
  };

  const fastForwardSeconds = (secs) => {
    if (timerPhase === 'study') {
      setStudySecondsElapsed(prev => {
        const next = Math.min(totalStudySeconds, prev + secs);
        if (next >= totalStudySeconds) {
          finishTripSession(next);
        }
        return next;
      });
    } else {
      setBreakSecondsRemaining(prev => Math.max(0, prev - secs));
    }
  };

  const skipToBreakOrFinish = () => {
    if (timerPhase === 'break') {
      setTimerPhase('study');
      setCompletedBreaks(c => c + 1);
      showToast('⏩ Đã bỏ qua trạm nghỉ! Xe tiếp tục chạy.');
    } else if (breaksCount > 0 && completedBreaks < breaksCount) {
      const nextBreakTarget = Math.floor((totalStudySeconds / (breaksCount + 1)) * (completedBreaks + 1));
      setStudySecondsElapsed(nextBreakTarget);
      setTimerPhase('break');
      setBreakSecondsRemaining(breakDurationMins * 60);
      showToast('☕ Đã chuyển đến Trạm Nghỉ Chân!');
    } else {
      finishTripSession(totalStudySeconds, false);
    }
  };

  const finishTripSession = (finalElapsedSecs = totalStudySeconds, isEarlyStop = false) => {
    setIsTimerRunning(false);
    setShowEarlyEndModal(false);
        if (isEarlyStop && tripMode === 'group' && groupRoom?.code && user.id) {
      supabase
        .from('room_members')
        .delete()
        .eq('room_code', groupRoom.code)
        .eq('user_id', user.id)
        .then();
    }
    const getLocalDateStr = (d) =>
      new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' }).format(d);
    const todayStr = getLocalDateStr(new Date());
    const yesterdayStr = getLocalDateStr(new Date(Date.now() - 86400000));

    const isFullCompleted = !isEarlyStop && finalElapsedSecs >= totalStudySeconds;
    const coinsEarned = isFullCompleted ? Math.max(5, Math.round((totalStudySeconds / 60) * 2) + 15) : 0;

    const lastCompletedDate = tripHistory.find((t) => (t.coinsEarned ?? 0) > 0)?.date;
    let newStreak = user.streak;
    if (isFullCompleted) {
      if (lastCompletedDate === todayStr) {
        newStreak = Math.max(1, user.streak);
      } else if (lastCompletedDate === yesterdayStr) {
        newStreak = user.streak + 1;
      } else {
        newStreak = 1;
      }
    }

    const unlockedNewProvince = isFullCompleted && !unlockedBadges.includes(endProvince);

    if (unlockedNewProvince) {
      setUnlockedBadges(prev => [...prev, endProvince]);
    }

    if (isFullCompleted) {
      playTripSound('finish');
      setUser(prev => ({
        ...prev,
        coins: prev.coins + coinsEarned,
        streak: newStreak,
        maxStreak: Math.max(prev.maxStreak, newStreak)
      }));
    }

    const newRecord = {
      id: `trip-${Date.now()}`,
      date: todayStr,
      start: startProvince,
      end: endProvince,
      duration: Math.max(1, Math.round(finalElapsedSecs / 60)),
      vehicle: activeSkinObj.name,
      coinsEarned: coinsEarned,
      mode: tripMode === 'group' ? `Nhóm (${groupRoom?.members?.length || 2} người)` : `Cá nhân (${activeTypeObj.name})`
    };

    setTripHistory(prev => [newRecord, ...prev]);
    setCompletedTripSummary({
      ...newRecord,
      isEarlyStop: !isFullCompleted,
      newBadgeUnlocked: unlockedNewProvince ? endProvince : null,
      streak: newStreak
    });
    setActiveScreen('completion');
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      if (document.pictureInPictureElement) {
        document.exitPictureInPicture().catch(() => {});
      }
    } catch (e) {}

        if (user.id) {
      const updatedCoins = isFullCompleted ? user.coins + coinsEarned : user.coins;
      const updatedMaxStreak = Math.max(user.maxStreak, newStreak);
      const updatedBadges = unlockedNewProvince ? [...unlockedBadges, endProvince] : unlockedBadges;

      supabase.from('study_history').insert({
        user_id: user.id,
        start_province: startProvince,
        end_province: endProvince,
        duration: newRecord.duration,
        vehicle: newRecord.vehicle,
        coins_earned: coinsEarned,
        mode: newRecord.mode
      }).then();

      supabase.from('profiles').update({
        coins: updatedCoins,
        streak: newStreak,
        max_streak: updatedMaxStreak,
        unlocked_badges: updatedBadges
      }).eq('id', user.id).then();
    }
  };

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#0D0706] font-['Be_Vietnam_Pro',sans-serif] flex flex-col selection:bg-[#CA4A6B] selection:text-white">
      <style>{`
        @keyframes zineMarquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-zine-marquee {
          display: flex;
          width: max-content;
          animation: zineMarquee 24s linear infinite;
        }
        .animate-zine-marquee:hover {
          animation-play-state: paused;
        }
        .font-zine-display {
          font-family: 'Big Shoulders Display', 'Oswald', sans-serif;
        }
        .caro-strip-cream {
          height: 12px;
          background-color: #FFFFFF;
          background-image:
            linear-gradient(45deg, #0D0706 25%, transparent 25%),
            linear-gradient(-45deg, #0D0706 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #0D0706 75%),
            linear-gradient(-45deg, transparent 75%, #0D0706 75%);
          background-size: 12px 12px;
          background-position: 0 0, 0 6px, 6px -6px, -6px 0;
        }
        .caro-strip-pink {
          height: 10px;
          background-color: #CECC93;
          background-image:
            linear-gradient(45deg, #CA4A6B 25%, transparent 25%),
            linear-gradient(-45deg, #CA4A6B 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, #CA4A6B 75%),
            linear-gradient(-45deg, transparent 75%, #CA4A6B 75%);
          background-size: 10px 10px;
          background-position: 0 0, 0 5px, 5px -5px, -5px 0;
        }
      `}</style>

      {/* TOAST NOTIFICATION */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 bg-[#1D3412] text-white px-5 py-3 rounded-xl border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] flex items-center gap-3 animate-bounce">
          <Sparkles className="w-5 h-5 text-[#CECC93]" />
          <span className="font-extrabold text-xs md:text-sm">{toastMessage}</span>
        </div>
      )}

      {/* HEADER NAVBAR (3 STRICT MAIN TABS) */}
      {!(activeScreen === 'study' && strictFocusMode) && (
        <header className="sticky top-0 z-40 bg-[#FFFFFF] border-b-3 border-[#0D0706]">

        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex items-center justify-between gap-4">
          <div 
            onClick={() => { setCurrentTab('home'); setActiveScreen('main'); }}
            className="cursor-pointer flex items-center gap-2.5 group"
          >
            
            <img
              src="/logo_web.png"
              alt="Cỗ Máy Thời Gian"
              className="w-11 h-11 object-contain"
            />

            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-black text-2xl md:text-3xl tracking-tight text-[#1D3412] uppercase leading-none font-zine-display">
                  CỖ MÁY THỜI GIAN
                </h1>
              </div>
              <p className="text-[10px] font-black text-[#CA4A6B] tracking-widest uppercase">Mô Phỏng Học Tập & Phượt 34 Tỉnh</p>
            </div>
          </div>

          <nav className="flex items-center gap-1 sm:gap-2 bg-[#CECC93]/50 p-1.5 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706]">
            <button
              onClick={() => { setCurrentTab('home'); if (activeScreen !== 'study') setActiveScreen('main'); }}
              className={`px-3 sm:px-5 py-1.5 rounded-lg font-black text-xs sm:text-sm uppercase tracking-wider transition-all border-2 ${
                currentTab === 'home'
                  ? 'bg-[#CA4A6B] text-white border-[#0D0706] shadow-[2px_2px_0px_#0D0706]'
                  : 'bg-transparent text-[#0D0706] border-transparent hover:bg-white/60'
              }`}
            >
              Trang Chủ
            </button>
            <button
              onClick={() => setCurrentTab('shop')}
              className={`px-3 sm:px-5 py-1.5 rounded-lg font-black text-xs sm:text-sm uppercase tracking-wider transition-all border-2 ${
                currentTab === 'shop'
                  ? 'bg-[#CA4A6B] text-white border-[#0D0706] shadow-[2px_2px_0px_#0D0706]'
                  : 'bg-transparent text-[#0D0706] border-transparent hover:bg-white/60'
              }`}
            >
              Cửa Hàng
            </button>
            <button
              onClick={() => setCurrentTab('profile')}
              className={`px-3 sm:px-5 py-1.5 rounded-lg font-black text-xs sm:text-sm uppercase tracking-wider transition-all border-2 ${
                currentTab === 'profile'
                  ? 'bg-[#CA4A6B] text-white border-[#0D0706] shadow-[2px_2px_0px_#0D0706]'
                  : 'bg-transparent text-[#0D0706] border-transparent hover:bg-white/60'
              }`}
            >
              Cá Nhân
            </button>
          </nav>

          <div className="flex items-center gap-2">
            {user.isLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  if (currentTab === 'profile') {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    setCurrentTab('profile');
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }
                }}
                title="Mở trang Cá Nhân"
                className="cursor-pointer flex items-center gap-2.5 bg-[#CECC93] hover:bg-[#FCE7F3] border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] px-3 py-1.5 rounded-xl transition-all active:translate-y-0.5"
              >
                <UserAvatarSvg size={28} />
                <div className="hidden md:block text-left">
                  <div className="font-black text-xs text-[#1D3412] leading-tight flex items-center gap-1">
                    {user.name}
                    {user.isPremium && <Crown className="w-3.5 h-3.5 text-[#CA4A6B] fill-current" />}
                  </div>
                  <div className="text-[10px] font-bold text-[#1D3412]/90 flex items-center gap-2">
                    <span className="flex items-center text-amber-800">🪙 {user.coins}</span>
                    <span className="flex items-center text-orange-800">🔥 {user.streak}d</span>
                  </div>
                </div>
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthModalInitialTab('login');
                  setShowAuthModal(true);
                }}
                className="bg-[#70973F] text-white hover:bg-[#5f8234] px-4 py-2 rounded-xl font-black text-xs md:text-sm uppercase border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center gap-1.5 transition-transform active:translate-y-0.5"
              >
                <User className="w-4 h-4" /> Đăng Nhập
              </button>
            )}
          </div>
        </div>

        {/* INDIE ZINE SCROLLING MARQUEE BAR (AT TOP OF ALL 3 MAIN TABS, HIDDEN IN TRIP FLOW & STUDY) */}
        {(currentTab === 'shop' || currentTab === 'profile' || (currentTab === 'home' && activeScreen === 'main')) && isAtTop && (
          <div className="bg-[#1D3412] text-[#CECC93] border-t-2 border-[#0D0706] py-1.5 overflow-hidden select-none">
            <div className="animate-zine-marquee flex items-center gap-8 text-[11px] font-black uppercase tracking-widest">
              {[0, 1].map((loopIdx) => (
                <div key={loopIdx} className="flex items-center gap-8 shrink-0">
                  <span>★ TẬP TRUNG HẾT SỨC — CHINH PHỤC HẾT MỨC</span>
                  <span className="text-[#CA4A6B]">✦</span>
                  <span>BẢN ĐỒ XUYÊN VIỆT 34 TỈNH THÀNH</span>
                  <span className="text-[#CA4A6B]">✦</span>
                  <span>XE MÁY • Ô TÔ 4C • Ô TÔ 7C • Ô TÔ 16C</span>
                  <span className="text-[#CA4A6B]">✦</span>
                  <span>SĂN HUY HIỆU ĐỊA PHƯƠNG & POSTCARD KỶ NIỆM</span>
                  <span className="text-[#CA4A6B]">✦</span>
                  <span>PREMIUM CHỈ 49K/NĂM</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </header>
    )}

      {/* MAIN CONTENT AREA */}
      <main className={`flex-1 w-full mx-auto max-w-7xl p-4 md:p-6 ${activeScreen === 'study' && strictFocusMode ? 'flex flex-col justify-center min-h-screen' : ''}`}>

        {/* ACTIVE STUDY INTERFACE */}
        {activeScreen === 'study' ? (
          <ActiveStudyScreen
            strictFocusMode={strictFocusMode}
            pausedByInfo={pausedByInfo}
            setPausedByInfo={setPausedByInfo}
            startLoc={startProvince}
            endLoc={endProvince}
            vehicleType={effectiveGroupTypeObj}
            vehicleSkin={effectiveGroupSkinObj}
            mapTheme={effectiveGroupMapThemeObj}
            scenery={effectiveGroupSceneryObj}
            routeShape={WINDING_ROUTE_SHAPES[routeShapeIndex]}
            totalStudySeconds={totalStudySeconds}
            studySecondsElapsed={studySecondsElapsed}
            timerPhase={timerPhase}
            breakSecondsRemaining={breakSecondsRemaining}
            breaksCount={breaksCount}
            breakDurationMins={breakDurationMins}
            completedBreaks={completedBreaks}
            isTimerRunning={isTimerRunning}
            setIsTimerRunning={setIsTimerRunning}
            playTripSound={playTripSound}
            onEndEarly={() => setShowEarlyEndModal(true)}
            tripMode={tripMode}
            groupRoom={groupRoom}
            ownedItems={ownedItems}
            user={user}
            onSelectTheme={(themeId) => setSelectedMapThemeId(themeId)}
            onSelectScenery={(sceneryId) => setSelectedSceneryId(sceneryId)}
          />
        ) : currentTab === 'home' ? (
          /* TAB 1: TRANG CHỦ & LUỒNG TẠO CHUYẾN */
          <div className="space-y-8">
            {activeScreen === 'main' && (
              <>
                {/* Y2K COLLAGE / GEN Z RETRO POP OPENING HERO BANNER */}
                <section
                  className="relative bg-[#FFFFFF] border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl overflow-hidden"
                  style={{
                    backgroundImage:
                      'linear-gradient(to right, rgba(13, 7, 6, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(13, 7, 6, 0.08) 1px, transparent 1px)',
                    backgroundSize: '26px 26px'
                  }}
                >
                  {/* Corner Halftone Dot Pattern Accents (Top-Left & Bottom-Right) */}
                  <div
                    className="pointer-events-none absolute -top-2 -left-2 w-40 h-40 opacity-35"
                    style={{
                      backgroundImage: 'radial-gradient(#CA4A6B 2.2px, transparent 2.2px)',
                      backgroundSize: '10px 10px'
                    }}
                  />
                  <div
                    className="pointer-events-none absolute -bottom-2 -right-2 w-48 h-48 opacity-40"
                    style={{
                      backgroundImage: 'radial-gradient(#70973F 2.4px, transparent 2.4px)',
                      backgroundSize: '10px 10px'
                    }}
                  />

                  <div className="relative z-10 p-6 sm:p-10 md:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    {/* Left Column: Ultra-concise Block Title + CTA */}
                    <div className="lg:col-span-7 flex flex-col items-start space-y-6">
                      <div className="relative inline-block">
                        {/* 4-point sparkle accent */}
                        <svg
                          className="w-7 h-7 text-[#CA4A6B] absolute -top-5 -left-4 -rotate-12"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z" />
                        </svg>

                        <h1
                          className="text-6xl sm:text-7xl md:text-8xl font-black uppercase font-zine-display tracking-tight leading-[0.9] text-[#CECC93] select-none"
                          style={{
                            WebkitTextStroke: '3px #0D0706',
                            textShadow: '6px 6px 0px #0D0706, 10px 10px 0px #CA4A6B'
                          }}
                        >
                          CỖ MÁY
                          <br />
                          THỜI GIAN
                        </h1>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (startTripSectionRef.current) {
                            startTripSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
                          }
                        }}
                        className="cursor-pointer bg-[#CA4A6B] hover:bg-[#b03c5a] text-white text-xl sm:text-2xl font-black px-9 py-4 rounded-xl border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] inline-flex items-center gap-3 uppercase tracking-wider font-zine-display transform hover:-translate-y-1 active:translate-y-0 transition-all"
                      >
                        <span>KHỞI HÀNH</span>
                        <ArrowRight className="w-6 h-6 stroke-[3]" />
                      </button>
                    </div>

                    {/* Right Column: Y2K Collage (Retro Clock/Vehicle SVG, Mini Polaroid Frames & 4-Point Sparkles) */}
                    <div className="lg:col-span-5 relative flex items-center justify-center min-h-[240px]">
                      {/* Decorative 4-Point Sparkle Stars (SVG) */}
                      <svg
                        className="w-9 h-9 text-[#CA4A6B] absolute top-1 left-4 sm:left-8 rotate-12"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path
                          d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
                          stroke="#0D0706"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <svg
                        className="w-7 h-7 text-[#70973F] absolute bottom-2 left-6 sm:left-10 -rotate-12"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path
                          d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
                          stroke="#0D0706"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <svg
                        className="w-8 h-8 text-[#CECC93] absolute top-2 right-4 sm:right-8 -rotate-6"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path
                          d="M12 1L14.6 9.4L23 12L14.6 14.6L12 23L9.4 14.6L1 12L9.4 9.4L12 1Z"
                          stroke="#0D0706"
                          strokeWidth="1.8"
                        />
                      </svg>

                      {/* Mini Polaroid Frame #1 (Top-Left Tilted) */}
                      <div className="absolute -top-2 left-10 sm:left-14 bg-white p-2 pb-5 border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] -rotate-12 z-10 w-24">
                        <div className="h-14 bg-[#CECC93] border border-[#0D0706] flex items-center justify-center">
                          <svg width="36" height="36" viewBox="0 0 64 64" fill="none">
                            <circle cx="16" cy="46" r="8" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
                            <circle cx="48" cy="46" r="8" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
                            <path d="M 16 46 L 26 32 L 38 32 L 48 46 M 34 20 L 40 32 L 45 18" stroke="#0D0706" strokeWidth="3.5" strokeLinecap="round" />
                            <path d="M 20 32 Q 30 24 40 32 Z" fill="#CA4A6B" stroke="#0D0706" strokeWidth="3" />
                          </svg>
                        </div>
                        <div className="mt-1.5 h-1.5 w-12 bg-[#0D0706]/20 rounded mx-auto" />
                      </div>

                      {/* Center Main Retro Time-Machine Clock & Cruiser SVG Illustration */}
                      <div className="relative z-20 bg-[#CECC93] border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] rounded-2xl p-4 rotate-2">
                        <svg width="168" height="148" viewBox="0 0 180 160" fill="none">
                          {/* Retro Alarm Clock */}
                          <circle cx="90" cy="70" r="46" fill="#FFFFFF" stroke="#0D0706" strokeWidth="4" />
                          <circle cx="90" cy="70" r="37" fill="#CECC93" stroke="#0D0706" strokeWidth="2.5" strokeDasharray="4 4" />
                          <path d="M52 34L62 43M128 34L118 43" stroke="#0D0706" strokeWidth="4.5" strokeLinecap="round" />
                          <path d="M46 28C51 22 60 22 65 28" stroke="#CA4A6B" strokeWidth="5" strokeLinecap="round" />
                          <path d="M134 28C129 22 120 22 115 28" stroke="#CA4A6B" strokeWidth="5" strokeLinecap="round" />
                          <path d="M90 48V70L106 80" stroke="#0D0706" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                          <circle cx="90" cy="70" r="5" fill="#CA4A6B" stroke="#0D0706" strokeWidth="2.5" />

                          {/* Retro Road & Cruiser Car at bottom */}
                          <path d="M16 134H164" stroke="#0D0706" strokeWidth="4" strokeLinecap="round" />
                          <path
                            d="M46 122Q54 102 70 102H110Q126 102 134 122L138 132H42L46 122Z"
                            fill="#CA4A6B"
                            stroke="#0D0706"
                            strokeWidth="3.5"
                          />
                          <path d="M64 118L70 106H110L116 118H64Z" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2.5" />
                          <circle cx="64" cy="133" r="9" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
                          <circle cx="64" cy="133" r="3" fill="#CECC93" />
                          <circle cx="116" cy="133" r="9" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
                          <circle cx="116" cy="133" r="3" fill="#CECC93" />
                        </svg>
                      </div>

                      {/* Mini Polaroid Frame #2 (Bottom-Right Tilted) */}
                      <div className="absolute -bottom-2 right-8 sm:right-12 bg-white p-2 pb-5 border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] rotate-12 z-30 w-24">
                        <div className="h-14 bg-[#70973F] border border-[#0D0706] flex items-center justify-center">
                          <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.4">
                            <path d="M3 17C7 9 11 19 15 11C17 7 19 8 21 6" strokeLinecap="round" />
                            <circle cx="3" cy="17" r="2.2" fill="#CECC93" stroke="#0D0706" strokeWidth="1.5" />
                            <circle cx="21" cy="6" r="2.2" fill="#CA4A6B" stroke="#0D0706" strokeWidth="1.5" />
                          </svg>
                        </div>
                        <div className="mt-1.5 h-1.5 w-12 bg-[#0D0706]/20 rounded mx-auto" />
                      </div>
                    </div>
                  </div>
                </section>

                <div
                  ref={startTripSectionRef}
                  className="relative bg-[#CECC93] border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl overflow-hidden scroll-mt-24"
                >
                  <div className="p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
                    <div className="lg:col-span-7 space-y-5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-block bg-[#70973F] text-white font-black text-xs px-3 py-1.5 rounded-lg border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase tracking-wider -rotate-1">
                          Trải nghiệm phượt mô phỏng 34 tỉnh thành
                        </span>
                        <span className="inline-block bg-white text-[#0D0706] font-black text-[11px] px-2.5 py-1 rounded-full border-2 border-[#0D0706] rotate-2">
                          4 Hạng Xe 🇻🇳
                        </span>
                      </div>

                      <h1 className="text-5xl md:text-7xl font-black text-[#1D3412] leading-[0.95] uppercase font-zine-display tracking-tight">
                        TẬP TRUNG HẾT SỨC – <br />
                        <span className="inline-block bg-[#CA4A6B] text-white px-3 py-1 border-3 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] -rotate-1 mt-1">
                          CHINH PHỤC HẾT MỨC
                        </span>
                      </h1>

                      <p className="text-sm md:text-base text-[#0D0706] font-bold leading-relaxed max-w-xl bg-white/80 p-3.5 rounded-xl border-2 border-[#0D0706]">
                        Biến từng phút học tập thành chuyến hành trình xuyên Việt! Chọn phương tiện yêu thích, chinh phục mọi cung đường và sưu tầm trọn bộ dấu mộc 34 tỉnh thành.
                      </p>

                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        <button
                          onClick={() => {
                            requireAuth(() => setActiveScreen('mode_select'));
                          }}
                          className="bg-[#CA4A6B] text-white hover:bg-[#b03c5a] text-lg md:text-xl font-black px-8 py-4 rounded-xl border-3 border-[#0D0706] shadow-[5px_5px_0px_#0D0706] flex items-center gap-3 transform hover:-translate-y-1 active:translate-y-0 transition-all uppercase tracking-wider font-zine-display"
                        >
                          <Navigation className="w-6 h-6 fill-current" />
                          BẮT ĐẦU CHUYẾN ĐI
                        </button>
                        <button
                          type="button"
                          onClick={() => setCurrentTab('shop')}
                          className="cursor-pointer flex items-center gap-2 text-xs font-black text-[#1D3412] bg-white hover:bg-[#CA4A6B] hover:text-white px-3.5 py-2.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] rotate-1 hover:-translate-y-0.5 transition-all group"
                        >
                          <Flame className="w-4 h-4 text-[#CA4A6B] group-hover:text-[#CECC93] fill-current transition-colors" />
                          <span>Premium 49k/năm • Nạp xu từ 5k</span>
                        </button>
                      </div>
                    </div>

                    {/* HERO ROUTE PREVIEW */}
                    <div className="lg:col-span-5 flex justify-center">
                      <div className="w-full max-w-md bg-white border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] rounded-2xl p-4 relative transform rotate-1">
                        <div className="absolute -top-3 -left-3 bg-[#70973F] text-white text-[10px] font-black px-2.5 py-1 border-2 border-[#0D0706] -rotate-6 shadow-[2px_2px_0px_#0D0706] uppercase">
                          LIVE ROUTE TICKET
                        </div>
                        <div className="flex justify-between items-center mb-2 pb-2 border-b-2 border-dashed border-[#0D0706]">
                          <span className="font-black text-xs text-[#1D3412] uppercase flex items-center gap-1">
                            <Compass className="w-4 h-4 text-[#CA4A6B]" /> Bản Đồ Ngoằn Ngoèo 34 Tỉnh
                          </span>
                        </div>
                        <WindingRouteSvg
                          pathProgress={0.45}
                          startLoc="Hà Nội"
                          endLoc="Hải Phòng"
                          skinObj={VEHICLE_SKINS_DATA[0]}
                          mapTheme={activeMapThemeObj}
                          breaksCount={2}
                          height={190}
                        />
                        <div className="mt-2 text-center text-xs font-black text-[#1D3412] bg-[#CECC93]/40 py-1.5 rounded-lg border-2 border-[#0D0706]">
                          🛵 Xe Máy Cub 50cc Red • Chạy theo thời gian thực!
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CHECKERBOARD CARO DIVIDER */}
                  <div className="caro-strip-cream border-t-2 border-[#0D0706]" />
                </div>

                {/* SECTION: VỀ CHÚNG MÌNH (NEO-BRUTALISM GEN Z) */}
                <section className="bg-[#FCE7F3] border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] rounded-2xl p-6 md:p-8 space-y-6 relative overflow-hidden">
                  {/* Top Header Row: Title + Tilted Slogan Sticker */}
                  <div className="flex flex-wrap items-center gap-3 md:gap-4 border-b-2 border-[#0D0706] pb-4">
                    <h2 className="text-3xl md:text-5xl font-black text-[#1D3412] uppercase font-zine-display tracking-tight flex items-center gap-2">
                      <Sparkles className="w-7 h-7 text-[#CA4A6B] fill-current" /> VỀ CHÚNG MÌNH
                    </h2>
                    <span className="inline-block bg-[#CA4A6B] text-white text-xs md:text-sm font-black px-3.5 py-1.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] -rotate-2 uppercase tracking-wide">
                      ✦ "Mỗi phút tập trung, một hành trình mới"
                    </span>
                  </div>

                  {/* 3 Open & Readable Paragraphs with Highlighted Keywords */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] rounded-xl p-5 flex flex-col justify-between">
                      <p className="text-xs md:text-sm text-[#0D0706] font-medium leading-relaxed">
                        <strong className="font-black text-[#1D3412]">Cỗ Máy Thời Gian</strong> là nền tảng giúp việc học tập và làm việc trở nên thú vị hơn thông qua trải nghiệm <strong className="font-black text-[#CA4A6B]">gamification</strong>. Thay vì chỉ ngồi theo dõi đồng hồ, bạn có thể biến từng phút tập trung thành những chặng đường khám phá trên <strong className="font-black text-[#70973F]">bản đồ Việt Nam</strong>.
                      </p>
                      <span className="mt-4 inline-block self-start text-[10px] font-black uppercase bg-[#CECC93]/60 text-[#1D3412] px-2.5 py-0.5 rounded border border-[#0D0706]">
                        01 // Ý Tưởng Cốt Lõi
                      </span>
                    </div>

                    <div className="bg-white border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] rounded-xl p-5 flex flex-col justify-between">
                      <p className="text-xs md:text-sm text-[#0D0706] font-medium leading-relaxed">
                        Chọn điểm xuất phát, đặt điểm đến và bắt đầu <strong className="font-black text-[#1D3412]">hành trình của riêng mình</strong>. Mỗi khoảng thời gian tập trung sẽ đưa phương tiện của bạn tiến thêm một đoạn đường. Bạn cũng có thể rủ bạn bè cùng tham gia, tạo nên những <strong className="font-black text-[#CA4A6B]">chuyến đi nhóm</strong> đầy hứng khởi.
                      </p>
                      <span className="mt-4 inline-block self-start text-[10px] font-black uppercase bg-[#CECC93]/60 text-[#1D3412] px-2.5 py-0.5 rounded border border-[#0D0706]">
                        02 // Kết Nối & Chinh Phục
                      </span>
                    </div>

                    <div className="bg-white border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] rounded-xl p-5 flex flex-col justify-between">
                      <p className="text-xs md:text-sm text-[#0D0706] font-medium leading-relaxed">
                        Chúng mình tin rằng duy trì sự tập trung không nhất thiết phải là một nhiệm vụ nhàm chán. Với <strong className="font-black text-[#1D3412]">Cỗ Máy Thời Gian</strong>, mỗi nỗ lực đều được ghi nhận bằng những <strong className="font-black text-[#70973F]">phần thưởng, huy hiệu và dấu mốc</strong> đáng nhớ.
                      </p>
                      <span className="mt-4 inline-block self-start text-[10px] font-black uppercase bg-[#CECC93]/60 text-[#1D3412] px-2.5 py-0.5 rounded border border-[#0D0706]">
                        03 // Giá Trị Đồng Hành
                      </span>
                    </div>
                  </div>

                  {/* Closing Quote Banner */}
                  <div className="bg-[#1D3412] text-white border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] rounded-xl px-5 py-4 flex flex-wrap items-center justify-center gap-3 md:gap-5 relative overflow-hidden">
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="w-7 h-7 rounded-lg bg-[#CA4A6B] text-white border-2 border-[#0D0706] flex items-center justify-center -rotate-6 shadow-[2px_2px_0px_#0D0706]">
                        <Clock className="w-4 h-4 stroke-[2.5]" />
                      </span>
                      <span className="w-7 h-7 rounded-full bg-[#CECC93] text-[#0D0706] border-2 border-[#0D0706] flex items-center justify-center rotate-12 shadow-[2px_2px_0px_#0D0706]">
                        <Sparkles className="w-4 h-4 fill-current" />
                      </span>
                    </div>

                    <p className="font-black text-sm md:text-lg text-[#CECC93] uppercase font-zine-display tracking-wide text-center">
                      "CỖ MÁY THỜI GIAN – KHỞI HÀNH TẬP TRUNG, VỮNG BƯỚC THÀNH CÔNG!"
                    </p>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="w-7 h-7 rounded-full bg-[#70973F] text-white border-2 border-[#0D0706] flex items-center justify-center -rotate-12 shadow-[2px_2px_0px_#0D0706]">
                        <Zap className="w-4 h-4 fill-current" />
                      </span>
                      <span className="w-7 h-7 rounded-lg bg-white text-[#0D0706] border-2 border-[#0D0706] flex items-center justify-center rotate-6 shadow-[2px_2px_0px_#0D0706]">
                        <Car className="w-4 h-4 stroke-[2.5]" />
                      </span>
                    </div>
                  </div>
                </section>

                {/* SECTION: HƯỚNG DẪN SỬ DỤNG CỖ MÁY - INDIE ZINE MODULAR BLOCKS */}
                <div className="space-y-5">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h2 className="text-3xl md:text-5xl font-black text-[#1D3412] uppercase font-zine-display flex items-center gap-2 tracking-tight">
                      <Zap className="w-7 h-7 text-[#CA4A6B]" /> HƯỚNG DẪN SỬ DỤNG CỖ MÁY
                    </h2>
                    <span className="bg-[#CECC93] text-[#0D0706] text-[11px] font-black px-3 py-1 border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] -rotate-1 uppercase">
                      4 BƯỚC LÊN ĐƯỜNG
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    {/* STEP 01 */}
                    <div className="bg-[#FFFFFF] border-3 border-[#0D0706] shadow-[5px_5px_0px_#0D0706] p-5 rounded-2xl space-y-3 relative hover:-translate-y-1.5 transition-transform flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="w-11 h-11 bg-[#CA4A6B] text-white font-black text-2xl rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center font-zine-display -rotate-6">
                            01
                          </div>
                          <span className="text-[10px] font-black uppercase bg-[#CECC93] text-[#0D0706] px-2 py-0.5 rounded border border-[#0D0706] rotate-2">
                            LỘ TRÌNH
                          </span>
                        </div>
                        <h3 className="font-black text-xl text-[#1D3412] uppercase font-zine-display tracking-wide">
                          01. CHỌN ĐIỂM ĐẾN
                        </h3>
                        <p className="text-xs text-[#0D0706] font-bold leading-relaxed">
                          Chọn tỉnh/thành muốn chinh phục, thiết lập thời gian học và phương tiện cho chuyến đi.
                        </p>
                      </div>
                      <div className="pt-2 border-t-2 border-dashed border-[#0D0706] text-[10px] font-black text-[#CA4A6B] uppercase">
                        34 Tỉnh Thành • 4 Hạng Xe
                      </div>
                    </div>

                    {/* STEP 02 */}
                    <div className="bg-[#CECC93] border-3 border-[#0D0706] shadow-[5px_5px_0px_#0D0706] p-5 rounded-2xl space-y-3 relative hover:-translate-y-1.5 transition-transform flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="w-11 h-11 bg-[#70973F] text-white font-black text-2xl rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center font-zine-display rotate-6">
                            02
                          </div>
                          <span className="text-[10px] font-black uppercase bg-white text-[#1D3412] px-2 py-0.5 rounded border border-[#0D0706] -rotate-2">
                            ĐỘI HÌNH
                          </span>
                        </div>
                        <h3 className="font-black text-xl text-[#1D3412] uppercase font-zine-display tracking-wide">
                          02. LẬP CHUYẾN ĐI
                        </h3>
                        <p className="text-xs text-[#0D0706] font-bold leading-relaxed">
                          Đi một mình hoặc tạo phòng, mời bạn bè cùng tham gia hành trình học tập.
                        </p>
                      </div>
                      <div className="pt-2 border-t-2 border-dashed border-[#0D0706] text-[10px] font-black text-[#1D3412] uppercase">
                        Độc Hành Hoặc Đồng Đội
                      </div>
                    </div>

                    {/* STEP 03 */}
                    <div className="bg-[#70973F] text-white border-3 border-[#0D0706] shadow-[5px_5px_0px_#0D0706] p-5 rounded-2xl space-y-3 relative hover:-translate-y-1.5 transition-transform flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="w-11 h-11 bg-[#CECC93] text-[#0D0706] font-black text-2xl rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center font-zine-display -rotate-3">
                            03
                          </div>
                          <span className="text-[10px] font-black uppercase bg-[#1D3412] text-[#CECC93] px-2 py-0.5 rounded border border-[#0D0706] rotate-3">
                            FOCUS MODE
                          </span>
                        </div>
                        <h3 className="font-black text-xl text-white uppercase font-zine-display tracking-wide">
                          03. TẬP TRUNG & KHÁM PHÁ
                        </h3>
                        <p className="text-xs text-white/95 font-bold leading-relaxed">
                          Bắt đầu học, xe sẽ tiến về phía trước theo thời gian tập trung. Có thể nghỉ giữa chặng để nạp lại năng lượng.
                        </p>
                      </div>
                      <div className="pt-2 border-t-2 border-dashed border-white/50 text-[10px] font-black text-[#CECC93] uppercase">
                        Pomodoro & Trạm Nghỉ Chân
                      </div>
                    </div>

                    {/* STEP 04 */}
                    <div className="bg-[#CA4A6B] text-white border-3 border-[#0D0706] shadow-[5px_5px_0px_#0D0706] p-5 rounded-2xl space-y-3 relative hover:-translate-y-1.5 transition-transform flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="w-11 h-11 bg-[#1D3412] text-[#CECC93] font-black text-2xl rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center font-zine-display rotate-6">
                            04
                          </div>
                          <span className="text-[10px] font-black uppercase bg-white text-[#CA4A6B] px-2 py-0.5 rounded border border-[#0D0706] -rotate-3">
                            PHẦN THƯỞNG
                          </span>
                        </div>
                        <h3 className="font-black text-xl text-white uppercase font-zine-display tracking-wide">
                          04. CÁN ĐÍCH & NHẬN THƯỞNG
                        </h3>
                        <p className="text-xs text-white/95 font-bold leading-relaxed">
                          Hoàn thành chuyến đi, nhận xu, huy hiệu tỉnh thành và lưu lại thành tích của bạn.
                        </p>
                      </div>
                      <div className="pt-2 border-t-2 border-dashed border-white/50 text-[10px] font-black text-[#CECC93] uppercase">
                        Xu • Postcard • Huy Hiệu
                      </div>
                    </div>
                  </div>

                  {/* CHECKERBOARD CARO DIVIDER */}
                  <div className="caro-strip-pink border-2 border-[#0D0706] rounded-md" />
                </div>
              </>
            )}

            {/* STEP 1: CHỌN HÌNH THỨC (CÁ NHÂN HOẶC NHÓM) */}
            {activeScreen === 'mode_select' && (
              <div className="max-w-3xl mx-auto space-y-6 animate-fadeIn">
                <button
                  onClick={() => setActiveScreen('main')}
                  className="text-xs font-black text-[#1D3412] flex items-center gap-1 hover:underline uppercase"
                >
                  <ChevronLeft className="w-4 h-4" /> Quay lại trang chủ
                </button>

                <div className="text-center space-y-2">
                  <span className="inline-block bg-[#CECC93] text-[#0D0706] text-[10px] font-black px-3 py-1 border-2 border-[#0D0706] -rotate-2 uppercase">
                    CHỌN CHẾ ĐỘ XUẤT PHÁT
                  </span>
                  <h2 className="text-4xl md:text-5xl font-black text-[#1D3412] uppercase font-zine-display">
                    CHỌN HÌNH THỨC HÀNH TRÌNH
                  </h2>
                  <p className="text-xs md:text-sm text-gray-700 font-bold">
                    Tự phượt một mình hoặc thành lập đoàn nhóm với đủ 4 loại phương tiện.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div
                    onClick={() => {
                      setGroupRoom(null);
                      setTripMode('solo');
                      setActiveScreen('setup');
                    }}
                    className="cursor-pointer bg-white border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] p-6 rounded-2xl space-y-4 hover:bg-[#CECC93]/30 transition-colors group relative"
                  >
                    <div className="w-14 h-14 bg-[#CA4A6B] text-white rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center text-3xl group-hover:scale-110 transition-transform -rotate-3">
                      🛵
                    </div>
                    <div>
                      <span className="bg-[#CECC93] text-[#0D0706] text-[10px] font-black px-2.5 py-1 rounded border border-[#0D0706] uppercase">
                        CÁ NHÂN (1 NGƯỜI)
                      </span>
                      <h3 className="font-black text-2xl text-[#1D3412] uppercase mt-2 font-zine-display">Chuyến Đi Độc Hành</h3>
                      <p className="text-xs text-gray-700 font-bold mt-1 leading-relaxed">
                        Một mình cầm lái, chủ động thời gian tập trung và tự do chọn xe yêu thích.
                      </p>
                    </div>
                    <button className="w-full bg-[#CA4A6B] text-white font-black text-xs py-3 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase">
                      Chọn Chuyến Cá Nhân →
                    </button>
                  </div>

                  <div
                    onClick={() => {
                      setTripMode('group');
                      setActiveScreen('group_lobby');
                    }}
                    className="cursor-pointer bg-white border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] p-6 rounded-2xl space-y-4 hover:bg-[#CECC93]/30 transition-colors group relative"
                  >
                    <div className="w-14 h-14 bg-[#70973F] text-white rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center text-3xl group-hover:scale-110 transition-transform rotate-3">
                      🚐
                    </div>
                    <div>
                      <span className="bg-[#70973F] text-white text-[10px] font-black px-2.5 py-1 rounded border border-[#0D0706] uppercase">
                        ĐỒNG ĐỘI (2 - 16 NGƯỜI)
                      </span>
                      <h3 className="font-black text-2xl text-[#1D3412] uppercase mt-2 font-zine-display">Chuyến Đi Đồng Đội</h3>
                      <p className="text-xs text-gray-700 font-bold mt-1 leading-relaxed">
                        Tạo phòng chung xe cùng bạn bè, đồng bộ thời gian và cùng nhau chinh phục mọi cung đường.
                      </p>
                    </div>
                    <button className="w-full bg-[#70973F] text-white font-black text-xs py-3 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase">
                      Vào Phòng Học Nhóm →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 1.5: GROUP LOBBY */}
            {activeScreen === 'group_lobby' && (
              <GroupLobbyScreen
                user={user}
                onBack={() => {
                  setGroupRoom(null);
                  setActiveScreen('mode_select');
                }}
              onCreateRoom={(roomInfo) => {
                requireAuth(() => {
                  const randomCode = roomInfo?.code || ('CMTG-' + Math.floor(1000 + Math.random() * 9000));
                  const typeObj = VEHICLE_TYPES.find((v) => v.id === selectedVehicleTypeId) || VEHICLE_TYPES[0];
                  setGroupRoom({
                    code: randomCode,
                    name: roomInfo?.name || `Đoàn Xe Của ${user.name}`,
                    hostId: user.id,
                    maxCapacity: typeObj.maxCapacity,
                    vehicleTypeId: selectedVehicleTypeId,
                    selectedSkinId: selectedSkinId,
                    mapThemeId: selectedMapThemeId,
                    sceneryId: selectedSceneryId,
                    start: startProvince,
                    end: endProvince,
                    studyTime: studyDurationMins,
                    breaksCount: 0,
                    breakTime: 5,
                    members: [{ id: user.id, name: user.name, isHost: true }]
                  });
                  setTripMode('group');
                  setActiveScreen('setup');
                });
              }}
              onJoinRoom={(roomInfo) => {
                requireAuth(async () => {
                  const rawCode = typeof roomInfo === 'string' ? roomInfo : roomInfo?.code;
                  const cleanCode = (rawCode || '').trim().toUpperCase();
                  if (!cleanCode) {
                    showToast('Vui lòng nhập mã phòng hợp lệ!');
                    return;
                  }

                  const { data: roomData, error } = await supabase
                    .from('rooms')
                    .select('*')
                    .eq('code', cleanCode)
                    .single();

                  if (error || !roomData) {
                    showToast('❌ Không tìm thấy phòng này! Kiểm tra lại mã phòng nhé.');
                    return;
                  }
                  if (roomData.status !== 'waiting') {
                    showToast('⚠️ Chuyến xe này đã xuất phát hoặc kết thúc rồi!');
                    return;
                  }

                  const { data: currentMembers } = await supabase
                    .from('room_members')
                    .select('*')
                    .eq('room_code', cleanCode);

                  const memberList = currentMembers || [];
                  const alreadyIn = memberList.some((m) => m.user_id === user.id);

                  if (!alreadyIn && memberList.length >= roomData.max_capacity) {
                    showToast('🚫 Xe đã đủ ghế ngồi! Không thể lên thêm.');
                    return;
                  }

                  if (!alreadyIn) {
                    await supabase.from('room_members').insert({
                      room_code: cleanCode,
                      user_id: user.id,
                      user_name: user.name,
                      is_host: false
                    });
                  }

                  const updatedMembers = alreadyIn
                    ? memberList.map((m) => ({ id: m.user_id, name: m.user_name, isHost: m.is_host }))
                    : [
                        ...memberList.map((m) => ({ id: m.user_id, name: m.user_name, isHost: m.is_host })),
                        { id: user.id, name: user.name, isHost: false }
                      ];

                  setTripMode('group');
                  setSelectedVehicleTypeId(roomData.vehicle_type_id);
                  setSelectedSkinId(roomData.selected_skin_id);
                  setSelectedMapThemeId(roomData.map_theme_id);
                  setSelectedSceneryId(roomData.scenery_id);
                  setStartProvince(roomData.start_province);
                  setEndProvince(roomData.end_province);
                  setStudyDurationMins(roomData.study_time);
                  setBreaksCount(roomData.breaks_count ?? 0);
                  setBreakDurationMins(roomData.break_time ?? 5);
                  setStrictFocusMode(Boolean(roomData.strict_focus_mode));

                  setGroupRoom({
                    code: roomData.code,
                    name: roomData.name,
                    hostId: roomData.host_id,
                    maxCapacity: roomData.max_capacity,
                    vehicleTypeId: roomData.vehicle_type_id,
                    selectedSkinId: roomData.selected_skin_id,
                    mapThemeId: roomData.map_theme_id,
                    sceneryId: roomData.scenery_id,
                    start: roomData.start_province,
                    end: roomData.end_province,
                    studyTime: roomData.study_time,
                    breaksCount: roomData.breaks_count,
                    breakTime: roomData.break_time,
                    members: updatedMembers
                  });

                  const randomIdx = Math.floor(Math.random() * WINDING_ROUTE_SHAPES.length);
                  setRouteShapeIndex(randomIdx);
                  setActiveScreen('waiting_lobby');
                  showToast(`🎉 Đã lên xe thành công vào phòng ${cleanCode}!`);
                });
              }}

                onOpenPremiumModal={() => requireAuth(() => setShowPremiumModal(true))}
              />
            )}

            {/* STEP 2: SETUP TRIP */}
            {activeScreen === 'setup' && (
              <div className="space-y-6 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => setActiveScreen(tripMode === 'group' ? 'group_lobby' : 'mode_select')}
                    className="text-xs font-black text-[#1D3412] flex items-center gap-1 hover:underline uppercase"
                  >
                    <ChevronLeft className="w-4 h-4" /> Thay đổi hình thức
                  </button>
                  <div className="flex items-center gap-2">
                    <span className="bg-white text-[#1D3412] text-xs font-black px-3 py-1 rounded-lg border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706]">
                      🪙 {user.coins} Xu
                    </span>
                    <span className="bg-[#CA4A6B] text-white text-xs font-black px-3 py-1 rounded-full border-2 border-[#0D0706] uppercase">
                      Chế độ: {tripMode === 'group' ? 'Chuyến Đi Nhóm' : 'Chuyến Đi Cá Nhân'}
                    </span>
                  </div>
                </div>

                <div className="bg-[#CECC93]/30 border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] rounded-2xl p-6 md:p-8 space-y-8">
                  <div className="border-b-2 border-[#0D0706] pb-4 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-3xl md:text-4xl font-black text-[#1D3412] uppercase font-zine-display">
                        THIẾT LẬP HÀNH TRÌNH MÔ PHỎNG
                      </h2>
                    </div>
                    <span className="bg-[#1D3412] text-[#CECC93] text-[10px] font-black px-3 py-1 border-2 border-[#0D0706] rotate-1 uppercase">
                      STEP 02 // ROUTE CONFIG
                    </span>
                  </div>

                  {/* 1. SELECTION OF 34 PROVINCES */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="font-black text-xs text-[#1D3412] uppercase flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-[#70973F]" /> 1. ĐIỂM XUẤT PHÁT
                      </label>
                      <select
                        value={startProvince}
                        onChange={(e) => {
                          if (e.target.value === endProvince) {
                            showToast('Điểm xuất phát và điểm đến không được trùng nhau!');
                            return;
                          }
                          setStartProvince(e.target.value);
                        }}
                        className="w-full bg-white border-2 border-[#0D0706] rounded-xl p-3 font-bold text-sm text-[#0D0706] shadow-[3px_3px_0px_#0D0706] focus:outline-none"
                      >
                        {PROVINCES_34.map(p => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="font-black text-xs text-[#1D3412] uppercase flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-[#CA4A6B]" /> 2. Điểm Đến Chinh Phục
                      </label>
                      <select
                        value={endProvince}
                        onChange={(e) => {
                          if (e.target.value === startProvince) {
                            showToast('Điểm xuất phát và điểm đến không được trùng nhau!');
                            return;
                          }
                          setEndProvince(e.target.value);
                        }}
                        className="w-full bg-white border-2 border-[#0D0706] rounded-xl p-3 font-bold text-sm text-[#0D0706] shadow-[3px_3px_0px_#0D0706] focus:outline-none"
                      >
                        {PROVINCES_34.map(p => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* 2. VEHICLE TYPE & SKIN SELECTOR */}
                  <div className="space-y-4 bg-white p-5 rounded-2xl border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706]">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <label className="font-black text-xs text-[#1D3412] uppercase flex items-center gap-1.5">
                        <Car className="w-4 h-4 text-[#CA4A6B]" /> 3. CHỌN LOẠI XE & SKIN PHƯƠNG TIỆN
                      </label>
                      <span className="text-[10px] font-black text-gray-600 uppercase">Free: Xe máy & 4 chỗ • Premium: 7 chỗ & 16 chỗ</span>
                    </div>

                    {/* BƯỚC 1: BẢNG CHỌN 4 LOẠI XE (FREE: XE MÁY & Ô TÔ 4C; PREMIUM: Ô TÔ 7C & 16C) */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {VEHICLE_TYPES.map(vt => {
                        const isSelected = selectedVehicleTypeId === vt.id;
                        const isLockedByPremium = vt.requiresPremium && !user.isPremium;
                        const isTooSmallForGroup = tripMode === 'group' && groupRoom && groupRoom.members?.length > vt.maxCapacity;
                        const displayCapacityLabel =
                          tripMode === 'group'
                            ? vt.id === 'motorbike'
                              ? '2 người'
                              : vt.id === 'car4'
                              ? '2 - 4 người'
                              : vt.id === 'car7'
                              ? '2 - 7 người'
                              : '2 - 16 người'
                            : vt.capacityLabel;

                        return (
                          <div
                            key={vt.id}
                            onClick={() => {
                              if (isLockedByPremium) {
                                requireAuth(() => setShowPremiumModal(true));
                                return;
                              }
                              if (isTooSmallForGroup) {
                                showToast(`Nhóm hiện có ${groupRoom.members.length} người, vượt sức chứa ${vt.name}!`);
                                return;
                              }
                              handleSelectVehicleType(vt.id);
                            }}
                            className={`p-3 rounded-xl border-2 transition-all relative flex flex-col justify-between gap-2 ${
                              isTooSmallForGroup
                                ? 'bg-gray-100 border-gray-300 opacity-50 cursor-not-allowed'
                                : isSelected
                                ? 'bg-[#CECC93]/45 border-[#CA4A6B] ring-2 ring-[#CA4A6B] shadow-[3px_3px_0px_#CA4A6B] cursor-pointer'
                                : 'bg-white border-[#0D0706] shadow-[2px_2px_0px_#0D0706] hover:bg-[#CECC93]/20 cursor-pointer'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-2xl">{vt.icon}</span>
                              {isLockedByPremium ? (
                                <span className="bg-[#CECC93] text-[#0D0706] text-[9px] font-black px-1.5 py-0.5 rounded border border-[#0D0706] uppercase">
                                  👑 PREMIUM
                                </span>
                              ) : isSelected ? (
                                <span className="bg-[#CA4A6B] text-white text-[9px] font-black px-1.5 py-0.5 rounded border border-[#0D0706] uppercase">
                                  ✓ ĐÃ CHỌN
                                </span>
                              ) : (
                                <span className="bg-[#70973F]/20 text-[#1D3412] text-[9px] font-black px-1.5 py-0.5 rounded border border-[#0D0706] uppercase">
                                  FREE
                                </span>
                              )}
                            </div>

                            <div>
                              <p className="font-black text-xs text-[#1D3412]">
                                {vt.name} ({displayCapacityLabel})
                              </p>
                              <p className="text-[10px] font-bold text-gray-600">{displayCapacityLabel}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* BƯỚC 2: CAROUSEL SKINS CỦA LOẠI XE ĐÃ CHỌN (NỀN TRẮNG SÁNG ĐỒNG BỘ & THẺ CHUẨN 4 TRẠNG THÁI) */}
                    <div className="bg-[#FFFFFF] p-4 rounded-xl border-2 border-[#0D0706] space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-black text-[#1D3412] uppercase">
                          Skin Thuộc {activeTypeObj.name} (
                          {tripMode === 'group'
                            ? activeTypeObj.id === 'motorbike'
                              ? '2 người'
                              : activeTypeObj.id === 'car4'
                              ? '2 - 4 người'
                              : activeTypeObj.id === 'car7'
                              ? '2 - 7 người'
                              : '2 - 16 người'
                            : activeTypeObj.capacityLabel}
                          )
                        </span>
                        <span className="text-[#1D3412] font-black text-[11px] bg-[#CECC93]/40 px-2.5 py-0.5 rounded border border-[#0D0706] shadow-[1px_1px_0px_#0D0706]">
                          Số dư: 🪙 {user.coins} Xu
                        </span>
                      </div>

                      <div className="overflow-x-auto pt-2 pb-2">
                        <div className="flex items-stretch min-w-max space-x-3">
                          {VEHICLE_SKINS_DATA.filter(s => s.typeId === selectedVehicleTypeId).map(skin => {
                            const isOwned = ownedItems.includes(skin.id) || skin.accessType === 'free' || user.isPremium;
                            const isSelected = selectedSkinId === skin.id;
                            const isPremiumItem = skin.accessType === 'premium';
                            const isUnlocked = isOwned || (isPremiumItem && user.isPremium);
                            const canAffordCoin = skin.accessType === 'coin' && user.coins >= skin.price;

                            return (
                              <div
                                key={skin.id}
                                onClick={() => {
                                  if (isUnlocked) {
                                    setSelectedSkinId(skin.id);
                                  }
                                }}
                                className={`p-3.5 rounded-xl border-2 flex flex-col items-center justify-between transition-all relative bg-white ${
                                  isSelected
                                    ? 'border-[#CA4A6B] ring-2 ring-[#CA4A6B] shadow-[4px_4px_0px_#CA4A6B]'
                                    : 'border-[#0D0706] shadow-[2px_2px_0px_#0D0706] hover:bg-[#CECC93]/15'
                                } ${isUnlocked ? 'cursor-pointer' : ''}`}
                                style={{ width: '185px' }}
                              >
                                {isPremiumItem && !isUnlocked && (
                                  <span className="self-end bg-[#CECC93] text-[#0D0706] text-[9px] font-black px-2 py-0.5 rounded border border-[#0D0706] uppercase mb-1">
                                    👑 PREMIUM
                                  </span>
                                )}

                                <div
                                  className="w-14 h-14 rounded-full flex items-center justify-center relative mt-1 border-2 border-[#0D0706]"
                                  style={{ backgroundColor: skin.bgColor }}
                                >
                                  <VehicleSvgIcon typeId={skin.typeId} skinId={skin.id} color={skin.color} />
                                  {!isUnlocked && (
                                    <div className="absolute -bottom-1 -right-1 bg-[#0D0706] rounded-full p-1 border border-white">
                                      <Lock className="w-3 h-3 text-[#CECC93]" />
                                    </div>
                                  )}
                                </div>

                                <div className="text-center mt-2">
                                  <p className="text-[#1D3412] font-black text-xs truncate max-w-[160px]">{skin.shortName}</p>
                                  <p className="text-[10px] font-bold text-gray-600 mt-0.5">{skin.typeName}</p>
                                </div>

                                <div className="mt-3 w-full">
                                  {isUnlocked ? (
                                    <button
                                      type="button"
                                      onClick={() => setSelectedSkinId(skin.id)}
                                      className={`w-full text-[10px] font-black py-2 rounded-lg border-2 border-[#0D0706] uppercase transition-colors ${
                                        isSelected
                                          ? 'bg-[#CA4A6B] text-white'
                                          : 'bg-white hover:bg-[#CECC93]/40 text-[#0D0706]'
                                      }`}
                                    >
                                      {isSelected ? '✓ ĐANG CHỌN' : 'SỬ DỤNG'}
                                    </button>
                                  ) : isPremiumItem ? (
                                    <button
                                      type="button"
                                      onClick={() => requireAuth(() => setShowPremiumModal(true))}
                                      className="w-full text-[10px] font-black py-2 rounded-lg bg-[#CECC93] hover:bg-yellow-200 text-[#0D0706] border-2 border-[#0D0706] uppercase"
                                    >
                                      MỞ KHÓA PREMIUM
                                    </button>
                                  ) : canAffordCoin ? (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        requireAuth(() => {

                                          const nextCoins = Math.max(0, user.coins - skin.price);
                                          const nextOwned = Array.from(new Set([...ownedItems, skin.id]));
                                          setUser(prev => ({ ...prev, coins: nextCoins }));
                                          setOwnedItems(nextOwned);
                                          setSelectedSkinId(skin.id);
                                          if (user.id) {
                                            supabase.from('profiles').update({ coins: nextCoins, owned_items: nextOwned }).eq('id', user.id).then();
                                          }
                                          showToast(`🎉 Đã mua & trang bị ngay ${skin.shortName} (-${skin.price} Xu)!`);

                                        });
                                      }}
                                      className="w-full text-[10px] font-black py-2 rounded-lg bg-[#70973F] hover:bg-[#5f8234] text-white border-2 border-[#0D0706] uppercase"
                                    >
                                      MUA NGAY ({skin.price} XU)
                                    </button>
                                  ) : (
                                    <div className="space-y-1 text-center">
                                      <p className="text-[9px] font-extrabold text-[#CA4A6B] leading-tight">
                                        Thiếu {skin.price - user.coins} Xu
                                      </p>
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setCurrentTab('shop');
                                          showToast('Bạn chưa đủ xu! Hãy nạp tiền đổi xu tại Cửa hàng nhé.');
                                        }}
                                        className="w-full text-[10px] font-black py-2 rounded-lg bg-gray-200 hover:bg-gray-300 text-[#0D0706] border-2 border-[#0D0706] uppercase"
                                      >
                                        TỚI CỬA HÀNG →
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 3. SELECT MAP THEME (UNIFIED 4 CARD & BUTTON STATES) */}
                  <div className="space-y-3 bg-white p-5 rounded-2xl border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706]">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <label className="font-black text-xs text-[#1D3412] uppercase flex items-center gap-1.5">
                        <Palette className="w-4 h-4 text-[#70973F]" /> 4. CHỌN GIAO DIỆN BẢN ĐỒ SỬ DỤNG
                      </label>
                      <span className="text-[10px] font-black text-gray-600 uppercase">Đủ xu mua ngay • Thiếu xu tới Cửa hàng</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {MAP_THEMES.map(theme => {
                        const isOwned = ownedItems.includes(theme.id) || theme.accessType === 'free' || (theme.accessType === 'premium' || user.isPremium);
                        const isSelected = selectedMapThemeId === theme.id;
                        const isPremiumTheme = theme.accessType === 'premium';
                        const canAfford = theme.accessType === 'coin' && user.coins >= theme.price;

                        return (
                          <div
                            key={theme.id}
                            onClick={() => {
                              if (isOwned) {
                                setSelectedMapThemeId(theme.id);
                              }
                            }}
                            className={`bg-white p-3.5 rounded-xl border-2 transition-all flex flex-col justify-between gap-3 ${
                              isSelected
                                ? 'border-[#CA4A6B] ring-2 ring-[#CA4A6B] shadow-[4px_4px_0px_#CA4A6B]'
                                : 'border-[#0D0706] shadow-[2px_2px_0px_#0D0706] hover:bg-[#CECC93]/15'
                            } ${isOwned ? 'cursor-pointer' : ''}`}
                          >
                            <div className="space-y-2">
                              <div
                                className="h-12 rounded-lg border-2 border-[#0D0706] px-2.5 flex items-center justify-between"
                                style={{ backgroundColor: theme.bgColor }}
                              >
                                <span
                                  className="inline-block w-16 h-2 rounded-full"
                                  style={{ backgroundColor: theme.progressColor }}
                                />
                                {isPremiumTheme && !isOwned && (
                                  <span className="bg-[#CECC93] text-[#0D0706] text-[9px] font-black px-2 py-0.5 rounded border border-[#0D0706] uppercase">
                                    👑 PREMIUM
                                  </span>
                                )}
                              </div>
                              <div>
                                <p className="font-black text-xs text-[#1D3412] leading-snug">
                                  {theme.title}
                                </p>
                                <p className="text-[10px] font-medium text-gray-600 line-clamp-2 mt-0.5">
                                  {theme.desc}
                                </p>
                              </div>
                            </div>

                            <div className="w-full">
                              {isOwned ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedMapThemeId(theme.id)}
                                  className={`w-full text-[10px] font-black py-2 rounded-lg border-2 border-[#0D0706] uppercase transition-colors ${
                                    isSelected
                                      ? 'bg-[#CA4A6B] text-white'
                                      : 'bg-white hover:bg-[#CECC93]/40 text-[#0D0706]'
                                  }`}
                                >
                                  {isSelected ? '✓ ĐANG CHỌN' : 'SỬ DỤNG'}
                                </button>
                              ) : isPremiumTheme ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    requireAuth(() => setShowPremiumModal(true));
                                  }}
                                  className="w-full bg-[#CECC93] hover:bg-yellow-200 text-[#0D0706] text-[10px] font-black py-2 rounded-lg border-2 border-[#0D0706] uppercase"
                                >
                                  MỞ KHÓA PREMIUM
                                </button>
                              ) : canAfford ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    requireAuth(() => {
                                      const nextCoins = Math.max(0, user.coins - theme.price);
                                      const nextOwned = Array.from(new Set([...ownedItems, theme.id]));
                                      setUser(prev => ({ ...prev, coins: nextCoins }));
                                      setOwnedItems(nextOwned);
                                      setSelectedMapThemeId(theme.id);
                                      if (user.id) {
                                        supabase.from('profiles').update({ coins: nextCoins, owned_items: nextOwned }).eq('id', user.id).then();
                                      }
                                      showToast(`🗺️ Đã mua & áp dụng ${theme.title} (-${theme.price} Xu)!`);

                                    });
                                  }}
                                  className="w-full bg-[#70973F] hover:bg-[#5f8234] text-white text-[10px] font-black py-2 rounded-lg border-2 border-[#0D0706] uppercase"
                                >
                                  MUA NGAY ({theme.price} XU)
                                </button>
                              ) : (
                                <div className="space-y-1 text-center">
                                  <p className="text-[9px] font-extrabold text-[#CA4A6B]">
                                    Thiếu {theme.price - user.coins} Xu
                                  </p>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setCurrentTab('shop');
                                      showToast('Chuyển tới Cửa hàng để đổi tiền lấy xu!');
                                    }}
                                    className="w-full bg-gray-200 hover:bg-gray-300 text-[#0D0706] text-[10px] font-black py-2 rounded-lg border-2 border-[#0D0706] uppercase"
                                  >
                                    TỚI CỬA HÀNG →
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3.5 SELECT STUDY SCENERY (UNIFIED 4 CARD & BUTTON STATES) */}
                  <div className="space-y-3 bg-white p-5 rounded-2xl border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706]">
                    <div className="flex flex-wrap justify-between items-center gap-2">
                      <label className="font-black text-xs text-[#1D3412] uppercase flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-[#CA4A6B]" /> 5. CHỌN CẢNH QUAN HỌC TẬP (KHÔNG GIAN MÀN HÌNH HỌC)
                      </label>
                      <span className="text-[10px] font-black text-gray-600 uppercase">Áp dụng trực tiếp khi vào phiên tập trung</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {STUDY_SCENERIES.map(scenery => {
                        const isOwned =
                          ownedItems.includes(scenery.id) ||
                          scenery.accessType === 'free' ||
                          (scenery.accessType === 'premium' || user.isPremium);
                        const isSelected = selectedSceneryId === scenery.id;
                        const isPremiumScenery = scenery.accessType === 'premium';
                        const canAfford = scenery.accessType === 'coin' && user.coins >= scenery.price;

                        return (
                          <div
                            key={scenery.id}
                            onClick={() => {
                              if (isOwned) {
                                setSelectedSceneryId(scenery.id);
                              }
                            }}
                            className={`bg-white rounded-xl border-2 overflow-hidden flex flex-col justify-between transition-all ${
                              isSelected
                                ? 'border-[#CA4A6B] ring-2 ring-[#CA4A6B] shadow-[4px_4px_0px_#CA4A6B]'
                                : 'border-[#0D0706] shadow-[2px_2px_0px_#0D0706] hover:bg-[#CECC93]/15'
                            } ${isOwned ? 'cursor-pointer' : ''}`}
                          >
                            <div>
                              <div
                                className={`h-16 px-3 flex items-center justify-between border-b-2 border-[#0D0706] ${scenery.isLight ? 'text-[#0D0706]' : 'text-white'}`}
                                style={scenery.containerStyle}
                              >
                                <span className="text-2xl">{scenery.icon}</span>
                                {isPremiumScenery && !isOwned && (
                                  <span className="bg-[#CECC93] text-[#0D0706] text-[9px] font-black px-2 py-0.5 rounded border border-[#0D0706] uppercase">
                                    👑 PREMIUM
                                  </span>
                                )}
                              </div>
                              <div className="p-3 space-y-1">
                                <p className="font-black text-xs text-[#1D3412] leading-snug">
                                  {scenery.title}
                                </p>
                                <p className="text-[10px] font-medium text-gray-600 line-clamp-2">
                                  {scenery.desc}
                                </p>
                              </div>
                            </div>

                            <div className="p-3 pt-0 w-full">
                              {isOwned ? (
                                <button
                                  type="button"
                                  onClick={() => setSelectedSceneryId(scenery.id)}
                                  className={`w-full text-[10px] font-black py-2 rounded-lg border-2 border-[#0D0706] uppercase transition-colors ${
                                    isSelected
                                      ? 'bg-[#CA4A6B] text-white'
                                      : 'bg-white hover:bg-[#CECC93]/40 text-[#0D0706]'
                                  }`}
                                >
                                  {isSelected ? '✓ ĐANG CHỌN' : 'SỬ DỤNG'}
                                </button>
                              ) : isPremiumScenery ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    requireAuth(() => setShowPremiumModal(true));
                                  }}
                                  className="w-full bg-[#CECC93] hover:bg-yellow-200 text-[#0D0706] text-[10px] font-black py-2 rounded-lg border-2 border-[#0D0706] uppercase"
                                >
                                  MỞ KHÓA PREMIUM
                                </button>
                              ) : canAfford ? (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    requireAuth(() => {
                                      const nextCoins = Math.max(0, user.coins - sc.price);
                                      const nextOwned = Array.from(new Set([...ownedItems, sc.id]));
                                      setUser(prev => ({ ...prev, coins: nextCoins }));
                                      setOwnedItems(nextOwned);
                                      setSelectedSceneryId(sc.id);
                                      if (user.id) {
                                        supabase.from('profiles').update({ coins: nextCoins, owned_items: nextOwned }).eq('id', user.id).then();
                                      }
                                      showToast(`🎨 Đã mua & mở khóa ${sc.title} (-${sc.price} Xu)!`);

                                    });
                                  }}
                                  className="w-full bg-[#70973F] hover:bg-[#5f8234] text-white text-[10px] font-black py-2 rounded-lg border-2 border-[#0D0706] uppercase"
                                >
                                  MUA NGAY ({scenery.price} XU)
                                </button>
                              ) : (
                                <div className="space-y-1 text-center">
                                  <p className="text-[9px] font-extrabold text-[#CA4A6B]">
                                    Thiếu {scenery.price - user.coins} Xu
                                  </p>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setCurrentTab('shop');
                                      showToast(`Thiếu ${scenery.price} Xu! Tới Cửa hàng để đổi xu nhé.`);
                                    }}
                                    className="w-full bg-gray-200 hover:bg-gray-300 text-[#0D0706] text-[10px] font-black py-2 rounded-lg border-2 border-[#0D0706] uppercase"
                                  >
                                    TỚI CỬA HÀNG →
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. SHORTER STUDY DURATION PRESETS */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white p-5 rounded-xl border-2 border-[#0D0706]">
                    <div className="space-y-2">
                      <label className="font-black text-xs text-[#1D3412] uppercase flex items-center gap-1">
                        <Clock className="w-4 h-4 text-[#CA4A6B]" /> THỜI GIAN HỌC
                      </label>
                      <select
                        value={studyDurationMins}
                        onChange={(e) => setStudyDurationMins(Number(e.target.value))}
                        className="w-full bg-[#CECC93]/20 border-2 border-[#0D0706] rounded-xl p-2.5 font-black text-sm"
                      >
                        <option value={10}>10 phút (Tập trung nhanh)</option>
                        <option value={15}>15 phút (Khởi động nhẹ)</option>
                        <option value={25}>25 phút (Pomodoro chuẩn)</option>
                        <option value={45}>45 phút (1 Tiết học)</option>
                        <option value={60}>60 phút (1 Giờ chuyên sâu)</option>
                        <option value={90}>90 phút (Hành trình dài)</option>
                        <option value={120}>120 phút (Marathon ôn thi)</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="font-black text-xs text-[#1D3412] uppercase flex items-center gap-1">
                        <Coffee className="w-4 h-4 text-amber-800" /> Số Lần Nghỉ Trạm
                      </label>
                      <select
                        value={breaksCount}
                        onChange={(e) => setBreaksCount(Number(e.target.value))}
                        className="w-full bg-[#CECC93]/20 border-2 border-[#0D0706] rounded-xl p-2.5 font-black text-sm"
                      >
                        <option value={0}>Không nghỉ (Tập trung liên tục)</option>
                        <option value={1}>1 Trạm nghỉ</option>
                        <option value={2}>2 Trạm nghỉ</option>
                        <option value={3}>3 Trạm nghỉ</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="font-black text-xs text-[#1D3412] uppercase flex items-center gap-1">
                        <Clock className="w-4 h-4 text-blue-700" /> Thời Lượng Nghỉ Mỗi Trạm
                      </label>
                      <select
                        disabled={breaksCount === 0}
                        value={breakDurationMins}
                        onChange={(e) => setBreakDurationMins(Number(e.target.value))}
                        className="w-full bg-[#CECC93]/20 border-2 border-[#0D0706] rounded-xl p-2.5 font-black text-sm disabled:opacity-45"
                      >
                        <option value={3}>3 phút / trạm</option>
                        <option value={5}>5 phút / trạm</option>
                        <option value={10}>10 phút / trạm</option>
                        <option value={15}>15 phút / trạm</option>
                      </select>
                    </div>
                  </div>

                  {/* CHẾ ĐỘ CHỐNG XAO NHÃNG (BẬT/TẮT TRƯỚC KHI XUẤT VÉ) */}
                  <div
                    onClick={() => setStrictFocusMode((prev) => !prev)}
                    className={`cursor-pointer p-4 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-between gap-4 transition-colors ${
                      strictFocusMode ? 'bg-[#1D3412] text-white' : 'bg-white hover:bg-[#CECC93]/30 text-[#0D0706]'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <p className={`font-black text-xs uppercase flex items-center gap-1.5 ${strictFocusMode ? 'text-[#CECC93]' : 'text-[#1D3412]'}`}>
                        🛡️ Chế Độ Chống Xao Nhãng (Khóa Tab &amp; Toàn Màn Hình)
                      </p>
                      <p className={`text-[11px] font-bold ${strictFocusMode ? 'text-white/85' : 'text-gray-600'}`}>
                        {strictFocusMode
                          ? 'ĐANG BẬT: Tự động mở toàn màn hình khi xuất phát & tạm dừng xe nếu bạn rời tab.'
                          : 'ĐANG TẮT: Thoải mái chuyển tab tra tài liệu trong lúc học.'}
                      </p>
                    </div>

                    <button
                      type="button"
                      className={`w-14 h-8 rounded-full border-2 border-[#0D0706] p-1 transition-colors shrink-0 flex items-center ${
                        strictFocusMode ? 'bg-[#70973F] justify-end' : 'bg-gray-300 justify-start'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white border-2 border-[#0D0706] block" />
                    </button>
                  </div>

                  {/* TOTAL TIME SUMMARY & NEXT BUTTON */}
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-[#1D3412] text-white p-4 rounded-xl border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706]">
                    <div className="text-xs font-extrabold space-y-0.5">
                      <p className="text-[#CECC93] uppercase">Tổng Thời Gian Hành Trình (Học + Nghỉ):</p>
                      <p className="text-lg font-black font-zine-display tracking-wide">
                        {totalJourneyTimeMins} PHÚT ({studyDurationMins}p học + {breaksCount * breakDurationMins}p nghỉ)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleProceedToConfirmation}
                      className="cursor-pointer bg-[#CA4A6B] hover:bg-[#b03c5a] text-white font-black text-xs md:text-sm px-6 py-3.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase tracking-wider flex items-center gap-2"
                    >
                      XÁC NHẬN VÉ ĐI →
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: CLEAN FLAT MODERN BOARDING PASS / TRAIN TICKET */}
            {activeScreen === 'confirmation' && (
              <div className="min-h-[calc(100vh-140px)] flex flex-col justify-center items-center py-4 animate-fadeIn">
                <div className="w-full max-w-6xl space-y-5">
                  {/* Flat Outer Colored Frame Wrapper (No drop-shadow, no outer perforated dots) */}
                  <div className="bg-[#FFFDF9] border-[6px] border-[#CA4A6B] rounded-2xl overflow-hidden">
                    <div className="grid grid-cols-1 lg:grid-cols-12">
                      {/* MAIN TICKET LEFT SECTION (9/12 cols): Route Map + Itinerary */}
                      <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-12 border-b-2 lg:border-b-0 lg:border-r-2 border-dashed border-[#0D0706]">
                        {/* Route Map Column (5/12 of Main) */}
                        <div className="md:col-span-5 bg-[#CECC93]/45 p-4 md:p-5 flex flex-col justify-between gap-3 border-b-2 md:border-b-0 md:border-r border-[#0D0706]/20">
                          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg border-2 border-[#0D0706]">
                            <Compass className="w-4 h-4 text-[#CA4A6B] shrink-0" />
                            <span className="text-xs font-extrabold text-[#1D3412] uppercase font-zine-display tracking-wide">
                              XEM TRƯỚC BẢN ĐỒ TUYẾN ĐƯỜNG
                            </span>
                          </div>

                          <div className="bg-white p-1.5 rounded-xl border-2 border-[#0D0706] my-auto">
                            <WindingRouteSvg
                              pathProgress={0.0}
                              startLoc={startProvince}
                              endLoc={endProvince}
                              skinObj={effectiveGroupSkinObj}
                              mapTheme={effectiveGroupMapThemeObj}
                              routeShape={WINDING_ROUTE_SHAPES[routeShapeIndex]}
                              breaksCount={breaksCount}
                              height={172}
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#1D3412] bg-white px-3 py-1.5 rounded-lg border-2 border-[#0D0706]">
                            <span className="truncate">🟢 Điểm đầu: {startProvince}</span>
                            <span className="truncate">🔴 Điểm cuối: {endProvince}</span>
                          </div>
                        </div>

                        {/* Itinerary Details Column (7/12 of Main) */}
                        <div className="md:col-span-7 bg-[#FFFDF9] p-4 md:p-5 flex flex-col justify-between gap-3.5">
                          {/* Crimson Header Banner */}
                          <div className="bg-[#CA4A6B] text-white px-4 py-3 rounded-xl border-2 border-[#0D0706] flex items-center justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[11px] font-bold text-[#CECC93] uppercase tracking-wider">
                                VÉ CHUYẾN ĐI MÔ PHỎNG
                              </p>
                              <h2 className="text-xl md:text-2xl font-black uppercase font-zine-display tracking-wide leading-tight truncate">
                                {startProvince} ➔ {endProvince}
                              </h2>
                            </div>
                            <Ticket className="w-7 h-7 text-[#CECC93] shrink-0" />
                          </div>

                          {/* Itinerary Grid with Separated Map Theme & Scenery Cells */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs flex-1 content-center">
                            <div className="bg-white p-2.5 rounded-xl border-2 border-[#0D0706]">
                              <p className="text-[10px] font-bold text-gray-500 uppercase">Hành khách</p>
                              <p className="font-extrabold text-sm text-[#1D3412] truncate mt-0.5">{user.name}</p>
                            </div>

                            <div className="bg-white p-2.5 rounded-xl border-2 border-[#0D0706]">
                              <p className="text-[10px] font-bold text-gray-500 uppercase">Hình thức</p>
                              <p className="font-extrabold text-sm text-[#CA4A6B] mt-0.5">
                                {tripMode === 'group' ? 'Đồng đội' : 'Cá nhân'}
                              </p>
                            </div>

                            <div className="bg-white p-2.5 rounded-xl border-2 border-[#0D0706] sm:col-span-2">
                              <p className="text-[10px] font-bold text-gray-500 uppercase">Phương tiện &amp; Skin</p>
                              <p className="font-extrabold text-xs md:text-sm text-[#1D3412] mt-0.5">
                                {effectiveGroupTypeObj.icon} {effectiveGroupTypeObj.name} (
                                {tripMode === 'group'
                                  ? effectiveGroupTypeObj.id === 'motorbike'
                                    ? '2 người'
                                    : effectiveGroupTypeObj.id === 'car4'
                                    ? '2 - 4 người'
                                    : effectiveGroupTypeObj.id === 'car7'
                                    ? '2 - 7 người'
                                    : '2 - 16 người'
                                  : effectiveGroupTypeObj.capacityLabel}
                                ) • <span className="text-[#70973F]">{effectiveGroupSkinObj.shortName}</span>
                              </p>
                            </div>

                            <div className="bg-white p-2.5 rounded-xl border-2 border-[#0D0706]">
                              <p className="text-[10px] font-bold text-gray-500 uppercase">Giao diện Map</p>
                              <p className="font-extrabold text-xs text-[#1D3412] mt-0.5 leading-snug">
                                🗺️ {effectiveGroupMapThemeObj.title}
                              </p>
                            </div>

                            <div className="bg-white p-2.5 rounded-xl border-2 border-[#0D0706]">
                              <p className="text-[10px] font-bold text-gray-500 uppercase">Cảnh quan</p>
                              <p className="font-extrabold text-xs text-[#1D3412] mt-0.5 leading-snug">
                                {effectiveGroupSceneryObj.icon} {effectiveGroupSceneryObj.title}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* RIGHT TICKET STUB (3/12 cols): Unified Sans-Serif & Display Typography */}
                      <div className="lg:col-span-3 bg-[#FFFDF9] p-4 md:p-5 flex flex-col justify-between gap-3 relative">
                        <div className="flex items-center justify-between border-b-2 border-[#0D0706] pb-2">
                          <span className="text-sm font-black uppercase text-[#1D3412] font-zine-display tracking-wider">
                            CUỐNG VÉ
                          </span>
                          <span className="bg-[#70973F] text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded border border-[#0D0706] uppercase">
                            ✓ BOARDING
                          </span>
                        </div>

                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border border-[#0D0706]">
                            <span className="font-semibold text-gray-600">Thời gian học:</span>
                            <span className="font-extrabold text-[#1D3412]">{studyDurationMins} Phút</span>
                          </div>

                          <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border border-[#0D0706]">
                            <span className="font-semibold text-gray-600">Số trạm nghỉ:</span>
                            <span className="font-extrabold text-[#1D3412]">{breaksCount} Trạm</span>
                          </div>

                          <div className="flex items-center justify-between bg-white px-3 py-1.5 rounded-lg border border-[#0D0706]">
                            <span className="font-semibold text-gray-600">Mỗi trạm nghỉ:</span>
                            <span className="font-extrabold text-[#1D3412]">
                              {breaksCount === 0 ? 'Không nghỉ' : `${breakDurationMins} Phút`}
                            </span>
                          </div>

                          <div className="flex items-center justify-between bg-[#CECC93]/60 px-3 py-2 rounded-lg border-2 border-[#0D0706]">
                            <span className="font-extrabold text-[#1D3412]">Xu thưởng:</span>
                            <span className="font-black text-[#CA4A6B] text-xs">
                              +{(studyDurationMins * 2 + 15).toFixed(0)} Xu 🪙
                            </span>
                          </div>
                        </div>

                        {/* Barcode & Clean Circular Stamp */}
                        <div className="pt-2 border-t border-[#0D0706]/20 relative">
                          <div className="pr-10">
                            <div className="h-7 w-full flex items-stretch justify-between gap-[2px] bg-white px-2 py-1 rounded border border-[#0D0706]">
                              {[3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 2, 1, 3, 1].map((w, idx) => (
                                <span
                                  key={idx}
                                  className="bg-[#0D0706] h-full inline-block"
                                  style={{ width: `${w}px` }}
                                />
                              ))}
                            </div>
                            <p className="text-[10px] font-bold tracking-widest text-center text-[#0D0706] mt-1">
                              VN-34-CMTG26
                            </p>
                          </div>

                          <div className="w-12 h-12 rounded-full border-2 border-[#CA4A6B] bg-white text-[#CA4A6B] flex flex-col items-center justify-center text-[7px] font-extrabold leading-tight text-center -rotate-12 absolute -bottom-1 right-0 pointer-events-none">
                            <span>★ DẤU MỘC</span>
                            <span>XUYÊN VIỆT</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Balanced Centered Action Buttons Below Ticket */}
                  <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        if (tripMode === 'group' && !groupRoom?.members?.some(m => m.name === user.name && m.isHost)) {
                          setGroupRoom(null);
                          setActiveScreen('group_lobby');
                        } else {
                          setActiveScreen('setup');
                        }
                      }}
                      className="cursor-pointer w-[180px] bg-[#CECC93] hover:bg-yellow-200 text-[#0D0706] font-black text-xs md:text-sm py-3.5 px-4 rounded-xl border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] uppercase tracking-wide flex items-center justify-center gap-2 transition-transform active:translate-y-0.5"
                    >
                      {tripMode === 'group' && !groupRoom?.members?.some(m => m.name === user.name && m.isHost) ? '← RỜI PHÒNG' : '← CHỈNH SỬA'}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (tripMode === 'group') {
                          const isHost = groupRoom?.hostId === user.id || !groupRoom?.hostId;
                          if (isHost) {
                            const roomPayload = {
                              code: groupRoom.code,
                              name: groupRoom.name || `Đoàn Xe Của ${user.name}`,
                              host_id: user.id,
                              vehicle_type_id: activeTypeObj.id,
                              selected_skin_id: activeSkinObj.id,
                              map_theme_id: selectedMapThemeId,
                              scenery_id: selectedSceneryId,
                              max_capacity: activeTypeObj.maxCapacity,
                              start_province: startProvince,
                              end_province: endProvince,
                              study_time: studyDurationMins,
                              breaks_count: breaksCount,
                              break_time: breakDurationMins,
                              strict_focus_mode: strictFocusMode,
                              status: 'waiting'
                            };
                            await supabase.from('rooms').upsert(roomPayload);
                            await supabase.from('room_members').upsert(
                              {
                                room_code: groupRoom.code,
                                user_id: user.id,
                                user_name: user.name,
                                is_host: true
                              },
                              { onConflict: 'room_code,user_id' }
                            );
                          }
                          setGroupRoom((prev) => ({
                            ...prev,
                            hostId: prev?.hostId || user.id,
                            maxCapacity: activeTypeObj.maxCapacity,
                            vehicleTypeId: activeTypeObj.id,
                            selectedSkinId: activeSkinObj.id,
                            mapThemeId: selectedMapThemeId,
                            sceneryId: selectedSceneryId,
                            start: startProvince,
                            end: endProvince,
                            studyTime: studyDurationMins,
                            breaks_count: breaksCount,
                            break_time: breakDurationMins,
                          }));
                          setActiveScreen('waiting_lobby');
                        } else {
                          startTripSession();
                        }
                      }}
                      className="cursor-pointer w-[280px] bg-[#70973F] hover:bg-[#5e8232] text-white font-black text-xs md:text-sm py-3.5 px-5 rounded-xl border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] uppercase tracking-wider flex items-center justify-center gap-2 transition-transform active:translate-y-0.5"
                    >
                      {tripMode === 'group' ? '🚪 VÀO PHÒNG CHỜ XUẤT PHÁT' : '▶ BẮT ĐẦU CHUYẾN ĐI'}
                    </button>
                  </div>
                </div>
              </div>
            )}
                        {/* STEP 3.5: WAITING LOBBY (PHÒNG CHỜ XUẤT PHÁT CHO NHÓM) */}
            {activeScreen === 'waiting_lobby' && groupRoom && (
              <WaitingLobbyScreen
                groupRoom={groupRoom}
                setGroupRoom={setGroupRoom}
                user={user}
                vehicleType={effectiveGroupTypeObj}
                vehicleSkin={effectiveGroupSkinObj}
                mapTheme={effectiveGroupMapThemeObj}
                scenery={effectiveGroupSceneryObj}
                startLoc={startProvince}
                endLoc={endProvince}
                studyDurationMins={studyDurationMins}
                onBack={() => setActiveScreen('confirmation')}
          onStartGroupTrip={async () => {
            const nowIso = new Date().toISOString();
            if (groupRoom?.code && groupRoom?.hostId === user.id) {
              await supabase
                .from('rooms')
                .update({ status: 'running', started_at: nowIso })
                .eq('code', groupRoom.code);
            }
            startTripSession(nowIso);
          }}
                showToast={showToast}
              />
            )}
          </div>
        ) : currentTab === 'shop' ? (
          /* TAB 2: CỬA HÀNG (SKIN XE, GIAO DIỆN BẢN ĐỒ & CẢNH QUAN) */
          <ShopTab
            user={user}
            ownedItems={ownedItems}
            onRedeemItem={(item) => {
              requireAuth(async () => {
                if (ownedItems.includes(item.id)) {
                  showToast(`Bạn đã sở hữu ${item.title || item.name}!`);
                  return;
                }
                const itemPrice = item.price || 299;
                if (user.coins >= itemPrice) {
                  const newCoins = user.coins - itemPrice;
                  const newOwned = [...ownedItems, item.id];
                  setUser(prev => ({ ...prev, coins: newCoins }));
                  setOwnedItems(newOwned);
                  showToast(`🎉 Đã đổi thành công ${item.name || item.title}!`);

                  if (user.id) {
                    await supabase
                      .from('profiles')
                      .update({ coins: newCoins, owned_items: newOwned })
                      .eq('id', user.id);
                  }
                } else {
                  setInsufficientCoinModal({ show: true, item: { ...item, price: itemPrice, title: item.name || item.title } });
                }
              });
            }}
            currentPremiumPrice={currentPremiumPrice}
            remainingPromoSlots={remainingPromoSlots}
            onActivatePremiumDirect={() =>
              requireAuth(() =>
                startVietQRPayment({
                  packageType: 'premium',
                  amountVnd: currentPremiumPrice,
                  coinsAmount: 0,
                  title:
                    remainingPromoSlots > 0
                      ? `Gói VIP Premium (Ưu đãi còn ${remainingPromoSlots}/20 suất)`
                      : 'Gói VIP Premium (1 Năm)'
                })
              )
            }
            onOpenTopUpModal={() => requireAuth(() => setShowTopUpModal(true))}
          />
        ) : (
          /* TAB 3: CÁ NHÂN */
          <ProfileTab
            user={user}
            ownedItems={ownedItems}
            unlockedBadges={unlockedBadges}
            tripHistory={tripHistory}
            onLogout={handleLogout}
            onOpenAuthModal={(initialTab = 'login') => {
              setAuthModalInitialTab(initialTab);
              setShowAuthModal(true);
            }}
            onViewPostcard={(trip) => setViewHistoryPostcard(trip)}
            onOpenPremiumModal={() => {
              setCurrentTab('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onGoToShop={() => {
              setCurrentTab('shop');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      {/* ========================================== */}
      {/* FOOTER (GEN Z RETRO / NEO-BRUTALISM)       */}
      {/* ========================================== */}
      {!(activeScreen === 'study' && strictFocusMode) && (
        <footer className="mt-12 bg-[#1D3412] text-[#CECC93] border-t-3 border-[#0D0706]">

        <div className="caro-strip-pink border-b-2 border-[#0D0706]" />

        <div className="max-w-7xl mx-auto px-4 md:px-8 py-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
            {/* Column 1: Brand Logo & Description */}
            <div className="space-y-4">
              <div
                onClick={() => {
                  setCurrentTab('home');
                  setActiveScreen('main');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="cursor-pointer inline-flex items-center gap-3 group"
              >
                <div className="w-11 h-11 bg-[#CA4A6B] rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center text-white transform -rotate-3 group-hover:rotate-6 transition-transform">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="13" r="8" fill="#CECC93" stroke="#0D0706" />
                    <path d="M12 9v4l2.5 2.5" stroke="#0D0706" />
                    <path d="M9 2h6" stroke="#0D0706" />
                    <path d="M12 2v3" stroke="#0D0706" />
                    <path d="M19 5l1.5 1.5" stroke="#0D0706" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-black text-2xl md:text-3xl tracking-tight text-white uppercase leading-none font-zine-display">
                    CỖ MÁY THỜI GIAN
                  </h2>
                  <span className="inline-block mt-1 bg-[#70973F] text-white text-[9px] font-black px-2 py-0.5 rounded border border-[#0D0706] uppercase tracking-wider">
                    STUDY & TRAVEL SIMULATOR
                  </span>
                </div>
              </div>

              <p className="text-xs md:text-sm text-[#CECC93]/90 font-semibold leading-relaxed max-w-sm">
                Nền tảng học tập tập trung kết hợp hành trình khám phá bản đồ Việt Nam.
              </p>
            </div>

            {/* Column 2: KHÁM PHÁ (Quick Navigation) */}
            <div className="space-y-3">
              <h3 className="font-black text-xl text-white uppercase font-zine-display tracking-wider flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#CA4A6B] border border-[#0D0706] inline-block rotate-12" />
                KHÁM PHÁ
              </h3>
              <ul className="space-y-2 text-xs md:text-sm font-extrabold">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentTab('home');
                      if (activeScreen !== 'study') setActiveScreen('main');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[#CA4A6B] transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 text-[#70973F]" /> Trang chủ
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentTab('shop');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[#CA4A6B] transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 text-[#70973F]" /> Cửa hàng
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentTab('profile');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="hover:text-[#CA4A6B] transition-colors flex items-center gap-2 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 text-[#70973F]" /> Cá nhân
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentTab('shop');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="text-white bg-[#CA4A6B] hover:bg-[#b03c5a] px-3 py-1 rounded-lg border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] inline-flex items-center gap-1.5 text-xs uppercase transition-transform active:translate-y-0.5 cursor-pointer mt-1"
                  >
                    <Crown className="w-3.5 h-3.5 fill-current" /> Nâng cấp Premium
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: LIÊN HỆ & CỘNG ĐỒNG */}
            <div className="space-y-3">
              <h3 className="font-black text-xl text-white uppercase font-zine-display tracking-wider flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-[#CECC93] border border-[#0D0706] inline-block -rotate-12" />
                LIÊN HỆ & CỘNG ĐỒNG
              </h3>

              <p className="text-xs font-extrabold text-white flex items-center gap-2 bg-white/10 px-3 py-2 rounded-xl border border-[#CECC93]/40 w-fit">
                <span>✉️</span>
                <a
                  href="mailto:comaythoigian.focus@gmail.com"
                  className="hover:underline text-[#CECC93]"
                >
                  comaythoigian.focus@gmail.com
                </a>
              </p>

              {/* Social Media & Feedback Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                {/* Facebook */}
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  title="Facebook Cỗ Máy Thời Gian"
                  className="w-10 h-10 bg-[#CECC93] hover:bg-white text-[#0D0706] rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center font-black text-lg transition-transform active:translate-y-0.5"
                >
                  f
                </a>

                {/* Instagram */}
                <a
                  href="https://www.instagram.com/cmtg_focus?fqnt=MXN4YXptc3MyNjRwMg=="
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  title="Instagram Cỗ Máy Thời Gian (@cmtg_focus)"
                  className="w-10 h-10 bg-[#CECC93] hover:bg-white text-[#0D0706] rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center transition-transform active:translate-y-0.5"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </a>

                {/* Threads */}
                <a
                  href="https://www.threads.com/@cmtg_focus?igshid=NTc4MTIwNjQ2YQ=="
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Threads"
                  title="Threads Cỗ Máy Thời Gian (@cmtg_focus)"
                  className="w-10 h-10 bg-[#CECC93] hover:bg-white text-[#0D0706] rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center transition-transform active:translate-y-0.5"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32L7.734 7.847c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221Z" />
                  </svg>
                </a>

                {/* Nút Góp ý / Báo lỗi */}
                <button
                  type="button"
                  onClick={() =>
                    showToast('💌 Mọi góp ý hoặc báo lỗi, bạn nhắn tin qua Facebook, Instagram/Threads (@cmtg_focus) hoặc gửi mail tới comaythoigian.focus@gmail.com nhé!')
                  }
                  className="cursor-pointer bg-[#70973F] hover:bg-[#5e8232] text-white font-black text-xs px-4 py-2.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase tracking-wider transition-transform active:translate-y-0.5"
                >
                  GÓP Ý / BÁO LỖI
                </button>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="mt-8 pt-5 border-t border-[#CECC93]/30 flex flex-wrap items-center justify-center gap-3 text-center">
            <span className="w-6 h-6 rounded-md bg-[#CA4A6B] text-white border border-[#0D0706] flex items-center justify-center -rotate-6">
              <Clock className="w-3.5 h-3.5" />
            </span>
            <p className="text-xs font-extrabold text-[#CECC93] tracking-wide">
              © 2026 CỖ MÁY THỜI GIAN • Khởi hành tập trung, vững bước thành công!
            </p>
            <span className="w-6 h-6 rounded-full bg-[#CECC93] text-[#0D0706] border border-[#0D0706] flex items-center justify-center rotate-12">
              <Sparkles className="w-3.5 h-3.5 fill-current" />
            </span>
            <span className="w-6 h-6 rounded-md bg-[#70973F] text-white border border-[#0D0706] flex items-center justify-center -rotate-3">
              <Car className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </footer>
    )}

      {/* ========================================== */}
      {/* MODALS SECTION                             */}
      {/* ========================================== */}

      {/* EARLY END CONFIRMATION MODAL (REPLACES BLOCKED window.confirm) */}
      {showEarlyEndModal && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="bg-white border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-md w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex justify-between items-center border-b-2 border-[#0D0706] pb-3">
              <h3 className="font-black text-2xl text-[#1D3412] uppercase font-zine-display flex items-center gap-2">
                <AlertCircle className="w-6 h-6 text-[#CA4A6B]" /> Kết Thúc Chuyến Đi Sớm?
              </h3>
              <button onClick={() => setShowEarlyEndModal(false)}>
                <X className="w-5 h-5 text-[#0D0706]" />
              </button>
            </div>

            <div className="bg-[#CECC93]/40 p-4 rounded-xl border-2 border-[#0D0706] space-y-2 text-xs font-bold text-[#0D0706]">
              <p>
                Bạn đã hoàn thành <span className="font-black text-[#70973F]">{Math.floor(studySecondsElapsed / 60)} phút {studySecondsElapsed % 60} giây</span> trên chặng <span className="font-black">{startProvince} ➔ {endProvince}</span>.
              </p>
              <p>
                Nếu dừng chuyến đi sớm trước khi hoàn thành 100% thời gian, bạn sẽ nhận <span className="font-black text-[#CA4A6B]">0 Xu</span> (chỉ cộng Xu khi cán đích trọn vẹn).
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowEarlyEndModal(false)}
                className="flex-1 bg-[#CECC93] hover:bg-yellow-200 text-[#0D0706] font-black text-xs py-3 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase"
              >
                Tiếp Tục Học
              </button>
              <button
                onClick={() => finishTripSession(studySecondsElapsed, true)}
                className="flex-1 bg-[#CA4A6B] hover:bg-[#b03c5a] text-white font-black text-xs py-3 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase"
              >
                Xác Nhận Dừng (0 Xu)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AUTH MODAL */}
      {showAuthModal && (
        <AuthModal
          initialTab={authModalInitialTab}
          onClose={() => setShowAuthModal(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

            {/* RESET PASSWORD MODAL */}
      {showResetPasswordModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-md w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex justify-between items-center border-b-2 border-[#0D0706] pb-3">
              <h3 className="font-black text-lg text-[#1D3412] uppercase flex items-center gap-2">
                Đặt Lại Mật Khẩu Mới
              </h3>
              <button
                type="button"
                onClick={() => setShowResetPasswordModal(false)}
                className="text-gray-700 hover:text-black"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-gray-700 font-medium">
              Vui lòng nhập mật khẩu mới cho tài khoản của bạn.
            </p>

            <form onSubmit={handleUpdateNewPassword} className="space-y-4">
              <input
                type="password"
                placeholder="Nhập mật khẩu mới (tối thiểu 6 ký tự)"
                value={newPasswordInput}
                onChange={(e) => setNewPasswordInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-[#0D0706] text-[#1D3412] font-medium focus:outline-none focus:ring-2 focus:ring-[#CA4A6B]"
                required
              />

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetPasswordModal(false)}
                  className="px-4 py-2 rounded-xl font-bold text-sm border-2 border-[#0D0706] bg-gray-100 text-[#0D0706] hover:bg-gray-200"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={isUpdatingPassword}
                  className="px-4 py-2 rounded-xl font-bold text-sm border-2 border-[#0D0706] bg-[#CA4A6B] text-white shadow-[3px_3px_0px_#0D0706] hover:translate-x-[1px] hover:translate-y-[1px] disabled:opacity-50"
                >
                  {isUpdatingPassword ? 'Đang lưu...' : 'Lưu Mật Khẩu'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* INSUFFICIENT COIN MODAL (STRICT 2 SEPARATE OPTIONS) */}
      {insufficientCoinModal.show && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-md w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex justify-between items-center border-b-2 border-[#0D0706] pb-3">
              <h3 className="font-black text-lg text-[#1D3412] uppercase flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-[#CA4A6B]" /> Chưa Đủ Số Dư Xu!
              </h3>
              <button onClick={() => setInsufficientCoinModal({ show: false, item: null })}>
                <X className="w-5 h-5 text-gray-700" />
              </button>
            </div>

            <div className="space-y-2 text-xs font-extrabold text-gray-800">
              <p>
                Vật phẩm <span className="font-black text-[#CA4A6B]">{insufficientCoinModal.item?.title}</span> có giá <span className="text-amber-600 font-black">{insufficientCoinModal.item?.price} Xu</span>.
              </p>
              <p>
                Số dư hiện tại của bạn: <span className="text-[#70973F] font-black">{user.coins} Xu</span> (Còn thiếu {insufficientCoinModal.item?.price - user.coins} Xu).
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <button
                onClick={() => {
                  setInsufficientCoinModal({ show: false, item: null });
                  setCurrentTab('home');
                  setActiveScreen('mode_select');
                  showToast('Hãy hoàn thành chuyến đi mới để tích lũy xu!');
                }}
                className="w-full bg-[#CECC93] hover:bg-yellow-200 text-[#0D0706] font-black text-xs py-3 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase"
              >
                1. TIẾP TỤC TÍCH LŨY XU (HỌC BẰNG CHUYẾN ĐI)
              </button>

              <button
                onClick={() => {
                  setInsufficientCoinModal({ show: false, item: null });
                  setShowTopUpModal(true);
                }}
                className="w-full bg-[#CA4A6B] hover:bg-[#b03c5a] text-white font-black text-xs py-3 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase"
              >
                2. NẠP TIỀN ĐỂ QUY ĐỔI RA XU
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOP-UP MODAL (5k=299, 6k=399, 8k=699, 10k=999 - TẠO ĐƠN VIETQR THẬT) */}
      {showTopUpModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-md w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex justify-between items-center border-b-2 border-[#0D0706] pb-3">
              <h3 className="font-black text-lg text-[#1D3412] uppercase flex items-center gap-2">
                <Coins className="w-5 h-5 text-amber-600" /> Nạp Tiền Đổi Xu (VietQR)
              </h3>
              <button type="button" onClick={() => setShowTopUpModal(false)}>
                <X className="w-5 h-5 text-gray-700" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {[
                { amountVnd: 5000, priceVnd: '5.000đ', coins: 299, label: 'Gói Tân Thủ 🐥' },
                { amountVnd: 6000, priceVnd: '6.000đ', coins: 399, label: 'Gói Phượt Thủ 🛵' },
                { amountVnd: 8000, priceVnd: '8.000đ', coins: 699, label: 'Gói Tiết Kiệm ⚡' },
                { amountVnd: 10000, priceVnd: '10.000đ', coins: 999, label: 'Gói Siêu Cấp 🏆' }
              ].map((pkg, idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={isCreatingOrder}
                  onClick={() =>
                    startVietQRPayment({
                      packageType: 'coins',
                      amountVnd: pkg.amountVnd,
                      coinsAmount: pkg.coins,
                      title: `${pkg.label} (+${pkg.coins} Xu)`
                    })
                  }
                  className="cursor-pointer bg-[#FCE7F3] border-2 border-[#0D0706] p-3 rounded-xl text-center space-y-1 hover:bg-[#CA4A6B] hover:text-white transition-colors group shadow-[2px_2px_0px_#0D0706] disabled:opacity-50"
                >
                  <p className="text-[10px] font-black text-[#CA4A6B] group-hover:text-pink-200 uppercase">{pkg.label}</p>
                  <p className="font-black text-xl text-amber-800 group-hover:text-amber-200">+{pkg.coins} XU</p>
                  <span className="inline-block bg-white text-[#0D0706] text-xs font-black px-2 py-0.5 rounded border border-[#0D0706]">
                    {pkg.priceVnd}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PREMIUM SUBSCRIPTION MODAL (49k/năm) */}
      {showPremiumModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-md w-full p-6 space-y-5 animate-scaleUp">
            <div className="flex justify-between items-center border-b-2 border-[#0D0706] pb-3">
              <h3 className="font-black text-lg text-[#1D3412] uppercase flex items-center gap-2 font-['Chakra_Petch',sans-serif]">
                <Crown className="w-5 h-5 text-[#CA4A6B] fill-current" /> ĐẶC QUYỀN PREMIUM
              </h3>
              <button type="button" onClick={() => setShowPremiumModal(false)}>
                <X className="w-5 h-5 text-gray-700" />
              </button>
            </div>

            <div className="bg-[#CECC93]/35 p-4 rounded-xl border-2 border-[#0D0706] text-xs md:text-sm font-extrabold text-[#1D3412] leading-relaxed">
              <p>
                Bạn chưa sở hữu gói Premium! Hãy nâng cấp để mở khóa xe 7–16 chỗ cùng toàn bộ skin siêu xe, bản đồ và cảnh quan đặc biệt.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowPremiumModal(false);
                setCurrentTab('shop');
              }}
              className="cursor-pointer w-full bg-[#CA4A6B] hover:bg-[#b03c5a] text-white font-black text-sm py-3.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase tracking-wide flex items-center justify-center gap-2"
            >
              🛍️ CHUYỂN ĐẾN CỬA HÀNG
            </button>
          </div>
        </div>
      )}

      {/* VIETQR PAYMENT MODAL (TỰ ĐỘNG SINH MÃ QR OCB & CHỜ THANH TOÁN REALTIME) */}
      {activePaymentOrder && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-md w-full p-6 space-y-4 animate-scaleUp">
            <div className="flex justify-between items-center border-b-2 border-[#0D0706] pb-3">
              <div>
                <span className="bg-[#70973F] text-white text-[10px] font-black px-2.5 py-0.5 rounded border border-[#0D0706] uppercase">
                  CỔNG THANH TOÁN TỰ ĐỘNG 24/7
                </span>
                <h3 className="font-black text-lg text-[#1D3412] uppercase mt-1">
                  {activePaymentOrder.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePaymentOrder(null)}
                className="cursor-pointer p-1.5 rounded-lg border-2 border-[#0D0706] bg-white hover:bg-[#FCE7F3]"
              >
                <X className="w-4 h-4 text-[#0D0706]" />
              </button>
            </div>

            {/* Khung ảnh mã QR động SePay */}
            <div className="bg-white border-2 border-[#0D0706] rounded-2xl p-4 flex flex-col items-center gap-3">
              <div className="p-3 bg-white rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706]">
                <QRCodeSVG
                  value={buildVietQRString({
                    bankBin: '970448',
                    accountNo: import.meta.env.VITE_SEPAY_ACC || '830710',
                    amount: activePaymentOrder.amountVnd,
                    addInfo: activePaymentOrder.orderCode
                  })}
                  size={200}
                  level="M"
                />
              </div>
              <p className="text-[11px] font-extrabold text-center text-[#1D3412]">
                Mở App Ngân hàng bất kỳ &amp; quét mã QR trên (Hệ thống đã điền sẵn số tiền và nội dung).
              </p>
            </div>

            {/* Thông tin đối chiếu chuyển khoản */}
            <div className="bg-[#CECC93]/40 border-2 border-[#0D0706] rounded-xl p-3.5 space-y-1.5 text-xs font-bold text-[#0D0706]">
              <div className="flex justify-between">
                <span>Ngân hàng nhận:</span>
                <span className="font-black text-[#1D3412]">{import.meta.env.VITE_SEPAY_BANK || 'OCB'}</span>
              </div>
              <div className="flex justify-between">
                <span>Số tài khoản:</span>
                <span className="font-black text-[#1D3412]">{import.meta.env.VITE_SEPAY_ACC || '830710'}</span>
              </div>
              <div className="flex justify-between">
                <span>Số tiền:</span>
                <span className="font-black text-[#CA4A6B]">{activePaymentOrder.amountVnd.toLocaleString('vi-VN')}đ</span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-dashed border-[#0D0706]">
                <span>Nội dung bắt buộc:</span>
                <span className="bg-[#CA4A6B] text-white font-black px-2.5 py-0.5 rounded border border-[#0D0706]">
                  {activePaymentOrder.orderCode}
                </span>
              </div>
            </div>

            <div className="bg-[#1D3412] text-[#CECC93] p-3 rounded-xl border-2 border-[#0D0706] text-center text-xs font-black flex items-center justify-center gap-2 animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Đang chờ ngân hàng xác nhận (Tự động cộng sau 3–5 giây)...</span>
            </div>
          </div>
        </div>
      )}

      {/* COMPLETION POSTCARD MODAL */}
      {activeScreen === 'completion' && completedTripSummary && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-3 border-[#0D0706] shadow-[10px_10px_0px_#0D0706] rounded-2xl max-w-lg w-full p-6 space-y-6 relative my-8 animate-scaleUp">
            <div className="absolute -top-4 -right-4 bg-[#CA4A6B] text-white font-black text-xs px-4 py-2 rounded-xl border-2 border-[#0D0706] transform rotate-12 shadow-[3px_3px_0px_#0D0706] uppercase">
              ★ ĐÃ HOÀN THÀNH ★
            </div>

            <div className="text-center space-y-2">
              <span className="text-4xl">{completedTripSummary.isEarlyStop ? '🛑' : '🎉'}</span>
              <h2 className="text-2xl font-black text-[#1D3412] uppercase font-['Chakra_Petch',sans-serif]">
                {completedTripSummary.isEarlyStop ? 'BIÊN BẢN DỪNG CHUYẾN SỚM' : 'POSTCARD CHỨNG NHẬN CHUYẾN ĐI'}
              </h2>
              <p className="text-xs font-bold text-gray-600">
                {completedTripSummary.isEarlyStop
                  ? 'Bạn đã kết thúc chuyến đi sớm nên nhận được 0 Xu cho chặng này.'
                  : 'Chúc mừng bạn đã cập bến an toàn & hoàn thành thời gian học tập!'}
              </p>
            </div>

            <div className="bg-[#CECC93]/40 border-3 border-[#0D0706] p-5 rounded-xl space-y-4 relative">
              <div className="flex items-center justify-between border-b-2 border-dashed border-[#0D0706] pb-3">
                <div>
                  <p className="text-[10px] font-black text-gray-500 uppercase">Hành trình phượt:</p>
                  <p className="font-black text-base text-[#1D3412]">{completedTripSummary.start} ➔ {completedTripSummary.end}</p>
                </div>
                <div className="w-12 h-12 bg-[#CA4A6B] text-white font-black text-[10px] rounded-full border-2 border-[#0D0706] flex items-center justify-center text-center leading-tight rotate-12">
                  DẤU MỘC<br/>CMTG
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
                <div className="bg-white p-2 rounded-lg border border-[#0D0706]">
                  <p className="text-[10px] text-gray-500 uppercase">Phút Học</p>
                  <p className="text-sm font-black text-[#1D3412]">{completedTripSummary.duration} Phút</p>
                </div>
                <div className="bg-white p-2 rounded-lg border border-[#0D0706]">
                  <p className="text-[10px] text-gray-500 uppercase">Xu Thưởng</p>
                  <p className="text-sm font-black text-amber-600">+{completedTripSummary.coinsEarned} Xu</p>
                </div>
                <div className="bg-white p-2 rounded-lg border border-[#0D0706]">
                  <p className="text-[10px] text-gray-500 uppercase">Chuỗi Streak</p>
                  <p className="text-sm font-black text-orange-600">🔥 {completedTripSummary.streak} Ngày</p>
                </div>
              </div>

              {completedTripSummary.newBadgeUnlocked && (
                <div className="bg-[#70973F] text-white p-3 rounded-lg border border-[#0D0706] text-xs font-bold flex items-center justify-between">
                  <span>🏆 Mở khóa Huy Hiệu Tỉnh Thành Mới:</span>
                  <span className="font-black underline uppercase">{completedTripSummary.newBadgeUnlocked}</span>
                </div>
              )}
            </div>

            <button
              onClick={() => {
                setScrollToTripStartPending(true);
                setActiveScreen('main');
                setCurrentTab('home');
                showToast('💾 Đã lưu chuyến đi vào hồ sơ Cá nhân!');
              }}
              className="cursor-pointer w-full bg-[#CA4A6B] hover:bg-[#b03c5a] text-white font-black text-sm py-3.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase tracking-wide"
            >
              LƯU CHUYẾN ĐI VÀ TRỞ LẠI TRANG CHỦ
            </button>
          </div>
        </div>
      )}

      {/* VIEW HISTORIC POSTCARD */}
      {viewHistoryPostcard && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center border-b-2 border-[#0D0706] pb-2">
              <h3 className="font-black text-base text-[#1D3412] uppercase">
                Postcard Kỷ Niệm: {viewHistoryPostcard.start} ➔ {viewHistoryPostcard.end}
              </h3>
              <button onClick={() => setViewHistoryPostcard(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-[#CECC93]/30 p-4 rounded-xl border-2 border-[#0D0706] space-y-2 text-xs font-bold">
              <p>🗓️ Ngày đi: {viewHistoryPostcard.date}</p>
              <p>🚘 Phương tiện: {viewHistoryPostcard.vehicle}</p>
              <p>⏱️ Thời gian học: {viewHistoryPostcard.duration} phút</p>
              <p>🪙 Xu thưởng: +{viewHistoryPostcard.coinsEarned} Xu</p>
            </div>
            <button
              onClick={() => setViewHistoryPostcard(null)}
              className="w-full bg-[#70973F] text-white font-black text-xs py-2.5 rounded-xl border-2 border-[#0D0706] uppercase"
            >
              Đóng Xem Postcard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// SUB-COMPONENT: PROFILE TAB (3 REALISTIC AUTH STATES)
// ==========================================
function ProfileTab({
  user,
  ownedItems,
  unlockedBadges,
  tripHistory,
  onLogout,
  onOpenAuthModal,
  onViewPostcard,
  onOpenPremiumModal,
  onGoToShop
}) {
  // Unified Collection Items across all 3 categories (Showcase only, no equip buttons)
  const collectionSkins = useMemo(() => {
    return VEHICLE_SKINS_DATA.filter(
      s => ownedItems.includes(s.id) || s.accessType === 'free' || (s.accessType === 'premium' || user.isPremium)
    );
  }, [ownedItems, user.isPremium]);

  const collectionThemes = useMemo(() => {
    return MAP_THEMES.filter(
      t => ownedItems.includes(t.id) || t.accessType === 'free' || (t.accessType === 'premium' || user.isPremium)
    );
  }, [ownedItems, user.isPremium]);

  const collectionSceneries = useMemo(() => {
    return STUDY_SCENERIES.filter(
      sc => ownedItems.includes(sc.id) || sc.accessType === 'free' || (sc.accessType === 'premium' || user.isPremium)
    );
  }, [ownedItems, user.isPremium]);

  const getOriginBadge = (accessType) => {
    if (accessType === 'free') {
      return { text: 'Mặc định', cls: 'bg-[#CECC93]/70 text-[#0D0706]' };
    }
    if (accessType === 'premium') {
      return { text: 'Đặc quyền Premium', cls: 'bg-[#FFCCD5] text-[#0D0706]' };
    }
    return { text: 'Đã đổi bằng Xu', cls: 'bg-[#70973F] text-white' };
  };

  // TRẠNG THÁI 1: CHƯA ĐĂNG NHẬP (KHÁCH) -> CHỈ HIỂN THỊ 1 CARD CĂN GIỮA TRANG
  if (!user.isLoggedIn) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center py-8 px-4 animate-fadeIn">
        <div className="max-w-lg w-full bg-[#CECC93] border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl p-8 text-center space-y-6">
          <div className="w-16 h-16 mx-auto bg-white rounded-2xl border-3 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] flex items-center justify-center -rotate-3">
            <Lock className="w-8 h-8 text-[#CA4A6B] stroke-[2.5]" />
          </div>

          <div className="space-y-2">
            <h2 className="text-3xl md:text-4xl font-black text-[#1D3412] uppercase font-zine-display tracking-tight">
              BẠN CHƯA ĐĂNG NHẬP
            </h2>
            <p className="text-xs md:text-sm font-bold text-[#0D0706]/85 leading-relaxed">
              Đăng nhập hoặc tạo tài khoản mới để lưu trữ Xu, chuỗi Streak, Bộ sưu tập và Huy hiệu 34 tỉnh thành của riêng bạn.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onOpenAuthModal('login')}
              className="cursor-pointer w-full sm:w-auto flex-1 bg-[#CA4A6B] hover:bg-[#b03c5a] text-white font-black text-xs md:text-sm px-6 py-3.5 rounded-xl border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] uppercase tracking-wide transition-transform active:translate-y-0.5"
            >
              ĐĂNG NHẬP
            </button>
            <button
              type="button"
              onClick={() => onOpenAuthModal('register')}
              className="cursor-pointer w-full sm:w-auto flex-1 bg-white hover:bg-[#FCE7F3] text-[#0D0706] font-black text-xs md:text-sm px-6 py-3.5 rounded-xl border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] uppercase tracking-wide transition-transform active:translate-y-0.5"
            >
              ĐĂNG KÝ TÀI KHOẢN MỚI
            </button>
          </div>
        </div>
      </div>
    );
  }

  // TRẠNG THÁI 2 & 3: ĐÃ ĐĂNG NHẬP (TÀI KHOẢN MỚI HOẶC TÀI KHOẢN ĐÃ CÓ DỮ LIỆU)
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 2-COLUMN BENTO HEADER: LEFT = PROFILE CARD, RIGHT = STREAK CARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* LEFT BENTO CARD: PROFILE */}
        <div className="lg:col-span-7 bg-[#CECC93] border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] rounded-2xl p-6 flex flex-col justify-between gap-5 relative">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-20 h-20 bg-white rounded-2xl border-3 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center shrink-0 -rotate-2 overflow-hidden">
              <UserAvatarSvg size={64} />
            </div>

            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-2xl md:text-3xl font-black text-[#1D3412] uppercase font-zine-display tracking-tight">
                  {user.name}
                </h2>

                {user.isPremium ? (
                  <span className="bg-[#CA4A6B] text-white text-[10px] font-black px-2.5 py-0.5 rounded-full border-2 border-[#0D0706] uppercase inline-flex items-center gap-1">
                    <Crown className="w-3 h-3 fill-current" /> 👑 PREMIUM
                  </span>
                ) : (
                  <span className="bg-white text-[#0D0706] text-[10px] font-black px-2.5 py-0.5 rounded-full border-2 border-[#0D0706] uppercase">
                    TÀI KHOẢN FREE
                  </span>
                )}
              </div>

              <p className="text-xs font-bold text-[#1D3412]/80 truncate">{user.email}</p>

              <div className="pt-1">
                <span className="inline-flex items-center gap-1.5 bg-white px-3.5 py-1 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] text-xs font-black text-amber-700">
                  🪙 Số dư: <strong className="text-[#1D3412]">{user.coins} Xu</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-3 border-t-2 border-dashed border-[#0D0706]">
            {!user.isPremium && (
              <button
                type="button"
                onClick={onOpenPremiumModal}
                className="cursor-pointer bg-[#FFD166] hover:bg-[#FF758F] text-[#0D0706] font-black text-xs px-4 py-2.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase inline-flex items-center gap-1.5 transition-all"
              >
                👑 NÂNG CẤP PREMIUM (49K/NĂM)
              </button>
            )}
            <button
              type="button"
              onClick={onLogout}
              className="cursor-pointer bg-white hover:bg-red-50 text-[#CA4A6B] font-black text-xs px-4 py-2.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase inline-flex items-center gap-1.5"
            >
              <LogOut className="w-4 h-4" /> ĐĂNG XUẤT
            </button>
          </div>
        </div>

        {/* RIGHT BENTO CARD: COMPACT STREAK CARD (NO 7-DAY ROW) */}
        <div className="lg:col-span-5 bg-white border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] rounded-2xl p-6 flex flex-col justify-center">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-block bg-[#CECC93] text-[#0D0706] text-[10px] font-black px-2.5 py-0.5 rounded border border-[#0D0706] uppercase">
                CHUỖI TẬP TRUNG
              </span>
              <div className="text-4xl md:text-5xl font-black text-[#CA4A6B] font-zine-display leading-none pt-1">
                🔥 {user.streak} NGÀY
              </div>
              <p className="text-xs font-extrabold text-[#1D3412]">
                Kỷ lục: {user.maxStreak} ngày
              </p>
            </div>
            <div className="w-14 h-14 rounded-2xl bg-[#FCE7F3] border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center justify-center text-3xl rotate-3 shrink-0">
              ⚡
            </div>
          </div>
        </div>
      </div>

      {/* SECTION: BỘ SƯU TẬP (UNIFIED SHOWCASE CARDS - NO EQUIP/APPLY BUTTONS) */}
      <div className="bg-white border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#0D0706] pb-3">
          <div>
            <h3 className="text-2xl md:text-3xl font-black text-[#1D3412] uppercase font-zine-display flex items-center gap-2">
              <ShoppingBag className="w-6 h-6 text-[#CA4A6B]" /> BỘ SƯU TẬP
            </h3>
            <p className="text-xs font-bold text-gray-600">
              Tất cả vật phẩm bạn đang sở hữu.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToShop}
            className="cursor-pointer bg-[#CA4A6B] hover:bg-[#b03c5a] text-white text-xs font-black px-4 py-2 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase"
          >
            + Mở Rộng Bộ Sưu Tập
          </button>
        </div>

        {/* 1. Skin phương tiện */}
        <div className="space-y-3">
          <h4 className="text-xs font-black text-[#1D3412] uppercase flex items-center gap-1.5">
            <Car className="w-4 h-4 text-[#70973F]" /> Skin phương tiện ({collectionSkins.length})
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {collectionSkins.map(skin => {
              const badge = getOriginBadge(skin.accessType);
              return (
                <div
                  key={skin.id}
                  className="bg-white border-2 border-[#0D0706] rounded-xl p-3.5 shadow-[3px_3px_0px_#0D0706] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div
                      className="h-20 rounded-lg border-2 border-[#0D0706] flex items-center justify-center"
                      style={{ backgroundColor: skin.bgColor }}
                    >
                      <VehicleSvgIcon typeId={skin.typeId} skinId={skin.id} color={skin.color} size={42} />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-500 uppercase">{skin.typeName}</p>
                      <p className="font-black text-xs text-[#1D3412] leading-snug">{skin.shortName}</p>
                    </div>
                  </div>
                  <span className={`inline-block self-start text-[10px] font-black px-2.5 py-0.5 rounded border border-[#0D0706] ${badge.cls}`}>
                    {badge.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Giao diện bản đồ */}
        <div className="space-y-3 pt-3 border-t-2 border-dashed border-[#0D0706]">
          <h4 className="text-xs font-black text-[#1D3412] uppercase flex items-center gap-1.5">
            <Palette className="w-4 h-4 text-[#CA4A6B]" /> Giao diện bản đồ ({collectionThemes.length})
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {collectionThemes.map(theme => {
              const badge = getOriginBadge(theme.accessType);
              return (
                <div
                  key={theme.id}
                  className="bg-white border-2 border-[#0D0706] rounded-xl p-3.5 shadow-[3px_3px_0px_#0D0706] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div
                      className="h-20 rounded-lg border-2 border-[#0D0706] flex items-center justify-center px-3"
                      style={{ backgroundColor: theme.bgColor }}
                    >
                      <span
                        className="w-16 h-2.5 rounded-full border border-[#0D0706]"
                        style={{ backgroundColor: theme.progressColor }}
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-500 uppercase">Giao diện bản đồ</p>
                      <p className="font-black text-xs text-[#1D3412] leading-snug">{theme.title}</p>
                    </div>
                  </div>
                  <span className={`inline-block self-start text-[10px] font-black px-2.5 py-0.5 rounded border border-[#0D0706] ${badge.cls}`}>
                    {badge.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Cảnh quan học tập */}
        <div className="space-y-3 pt-3 border-t-2 border-dashed border-[#0D0706]">
          <h4 className="text-xs font-black text-[#1D3412] uppercase flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-[#70973F]" /> Cảnh quan học tập ({collectionSceneries.length})
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {collectionSceneries.map(sc => {
              const badge = getOriginBadge(sc.accessType);
              return (
                <div
                  key={sc.id}
                  className="bg-white border-2 border-[#0D0706] rounded-xl p-3.5 shadow-[3px_3px_0px_#0D0706] flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2.5">
                    <div
                      className="h-20 rounded-lg border-2 border-[#0D0706] flex items-center justify-center text-3xl"
                      style={sc.containerStyle}
                    >
                      {sc.icon}
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-500 uppercase">Cảnh quan học tập</p>
                      <p className="font-black text-xs text-[#1D3412] leading-snug">{sc.title}</p>
                    </div>
                  </div>
                  <span className={`inline-block self-start text-[10px] font-black px-2.5 py-0.5 rounded border border-[#0D0706] ${badge.cls}`}>
                    {badge.text}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* SECTION: HUY HIỆU 34 TỈNH THÀNH VIỆT NAM (34 UNIQUE CUSTOM SVG ICONS) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-2xl md:text-3xl font-black text-[#1D3412] uppercase font-zine-display flex items-center gap-2">
            <Award className="w-6 h-6 text-[#CA4A6B]" /> HUY HIỆU 34 TỈNH THÀNH VIỆT NAM
          </h3>
          <span className="text-xs font-black text-[#70973F] bg-[#CECC93]/40 px-3 py-1 rounded-full border-2 border-[#0D0706]">
            Đã mở khóa: {unlockedBadges.length} / 34 Tỉnh Thành
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {PROVINCES_34.map((province, idx) => {
            const isUnlocked = unlockedBadges.includes(province);
            return (
              <div
                key={province}
                className={`p-3 rounded-xl border-2 border-[#0D0706] flex flex-col items-center justify-between text-center gap-2 transition-all ${
                  isUnlocked
                    ? 'bg-[#CECC93]/50 shadow-[3px_3px_0px_#0D0706]'
                    : 'bg-gray-100 opacity-55 grayscale'
                }`}
              >
                <div
                  className={`w-12 h-12 rounded-xl border-2 border-[#0D0706] flex items-center justify-center ${
                    isUnlocked ? 'bg-white' : 'bg-gray-200'
                  }`}
                >
                  <ProvinceBadgeSvg province={province} index={idx} unlocked={isUnlocked} />
                </div>
                <p className="font-black text-[11px] text-[#1D3412] leading-tight">{province}</p>
                <span
                  className={`text-[9px] font-black px-2 py-0.5 rounded border border-[#0D0706] uppercase ${
                    isUnlocked ? 'bg-[#70973F] text-white' : 'bg-white text-gray-500'
                  }`}
                >
                  {isUnlocked ? '✓ Đã Đạt' : 'Chưa Mở'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* SECTION: LỊCH SỬ CÁC CHUYẾN ĐI (NEAT ALIGNED HORIZONTAL CARDS OR EMPTY STATE) */}
      <div className="space-y-4">
        <h3 className="text-2xl md:text-3xl font-black text-[#1D3412] uppercase font-zine-display flex items-center gap-2">
          <Ticket className="w-6 h-6 text-[#CA4A6B]" /> LỊCH SỬ CÁC CHUYẾN ĐI
        </h3>

        {tripHistory.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-[#0D0706] rounded-2xl p-6 text-center">
            <p className="text-xs md:text-sm font-bold text-gray-600">
              Bạn chưa có chuyến đi nào. Hãy bắt đầu hành trình đầu tiên nhé!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {tripHistory.map(trip => (
              <div
                key={trip.id}
                className="bg-white border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] rounded-xl px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0">
                  <p className="font-black text-sm text-[#1D3412]">
                    📍 {trip.start} ➔ {trip.end}
                  </p>
                  <p className="text-xs text-gray-600 font-bold">
                    🗓️ {trip.date} • {trip.duration} Phút học • {trip.vehicle} ({trip.mode})
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-dashed border-gray-200">
                  <span className="bg-amber-50 border border-amber-400 px-2.5 py-1 rounded-lg text-xs font-black text-amber-700">
                    +{trip.coinsEarned} Xu 🪙
                  </span>
                  <button
                    type="button"
                    onClick={() => onViewPostcard(trip)}
                    className="cursor-pointer bg-[#CECC93] text-[#0D0706] hover:bg-yellow-200 font-black text-[11px] px-3.5 py-1.5 rounded-lg border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase"
                  >
                    XEM POSTCARD
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// SUB-COMPONENT: NEO-BRUTALISM TIME-TRAVELER AVATAR SVG
// ==========================================
function UserAvatarSvg({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      {/* Background circle */}
      <circle cx="32" cy="33" r="28" fill="#FCE7F3" stroke="#0D0706" strokeWidth="3.5" />
      {/* Headphones band */}
      <path d="M14 32C14 20 21 13 32 13C43 13 50 20 50 32" stroke="#0D0706" strokeWidth="4.5" strokeLinecap="round" />
      {/* Jacket / Shoulders */}
      <path d="M16 58C18 48 24 45 32 45C40 45 46 48 48 58" fill="#CA4A6B" stroke="#0D0706" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M27 45L32 52L37 45" fill="#CECC93" stroke="#0D0706" strokeWidth="2.5" strokeLinejoin="round" />
      {/* Face */}
      <rect x="20" y="22" width="24" height="22" rx="10" fill="#FFFFFF" stroke="#0D0706" strokeWidth="3.5" />
      {/* Hair / Cap Visor */}
      <path d="M19 26C20 18 26 16 33 16C40 16 44 19 45 25C39 22 26 22 19 26Z" fill="#1D3412" stroke="#0D0706" strokeWidth="2.5" />
      {/* Headphone Ear Cups */}
      <rect x="12" y="27" width="6" height="12" rx="3" fill="#70973F" stroke="#0D0706" strokeWidth="2.8" />
      <rect x="46" y="27" width="6" height="12" rx="3" fill="#70973F" stroke="#0D0706" strokeWidth="2.8" />
      {/* Eyes & Smile */}
      <circle cx="27" cy="32" r="2" fill="#0D0706" />
      <circle cx="37" cy="32" r="2" fill="#0D0706" />
      <path d="M29 37.5Q32 40.5 35 37.5" stroke="#CA4A6B" strokeWidth="2.5" strokeLinecap="round" />

      {/* Mũ Ông Già Noel đội nghiêng trên đầu */}
      <g transform="rotate(-12 32 16)">
        {/* Thân mũ đỏ */}
        <path
          d="M20 17C22 7 35 4 46 11L42 17H20Z"
          fill="#DC2626"
          stroke="#0D0706"
          strokeWidth="2.6"
          strokeLinejoin="round"
        />
        {/* Viền bông trắng quanh mũ */}
        <rect x="18" y="15" width="26" height="5" rx="2.5" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2.2" />
        {/* Quả bông trắng ở chóp mũ */}
        <circle cx="47" cy="12" r="3.5" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2.2" />
      </g>
    </svg>
  );
}

// ==========================================
// SUB-COMPONENT: 34 UNIQUE PROVINCE BADGE SVGS (NO DUPLICATES)
// ==========================================
function ProvinceBadgeSvg({ province, unlocked }) {
  const stroke = unlocked ? '#0D0706' : '#64748B';
  const primary = unlocked ? '#CA4A6B' : '#94A3B8';
  const secondary = unlocked ? '#70973F' : '#CBD5E1';
  const accent = unlocked ? '#CECC93' : '#E2E8F0';

  switch (province) {
    case 'Hà Nội': // Khuê Văn Các / Tháp Rùa
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M6 29H30" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <rect x="10" y="21" width="16" height="8" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M8 21L18 14L28 21H8Z" fill={primary} stroke={stroke} strokeWidth="2" />
          <path d="M12 14L18 8L24 14H12Z" fill={secondary} stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'TP. Hồ Chí Minh': // Tháp Bitexco Financial Tower
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M7 31H29" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M12 31L14.5 7C16.5 5.2 19 6.5 19.5 9.5L22 31H12Z" fill={primary} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M15.8 8.5L14.8 31M18 9.5L18.5 31" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.85" />
          <path d="M20.2 15.5H27.5C28.3 15.5 28.5 17.5 27.2 18L20.5 19.2" fill={accent} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'Đà Nẵng': // Cầu Rồng
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M4 26H32" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M6 26C10 15 15 15 18 22C21 15 26 14 30 22" stroke={primary} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="30" cy="13" r="3" fill={accent} stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'Hải Phòng': // Hoa Phượng Đỏ & Mỏ Neo Cảng Biển
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <circle cx="18" cy="13" r="5" fill={primary} stroke={stroke} strokeWidth="2" />
          <circle cx="13" cy="17" r="4" fill={primary} stroke={stroke} strokeWidth="2" />
          <circle cx="23" cy="17" r="4" fill={primary} stroke={stroke} strokeWidth="2" />
          <circle cx="18" cy="16" r="2.2" fill={accent} />
          <path d="M18 20V29M12 26C14 29 22 29 24 26" stroke={stroke} strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    case 'Cần Thơ': // Chợ Nổi Cái Răng
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M6 22L10 27H26L30 22H6Z" fill={accent} stroke={stroke} strokeWidth="2" />
          <circle cx="14" cy="19" r="3" fill={primary} stroke={stroke} strokeWidth="1.8" />
          <circle cx="21" cy="19" r="3" fill={secondary} stroke={stroke} strokeWidth="1.8" />
          <path d="M4 30C9 28 13 31 18 30C23 28 27 31 32 30" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Huế': // Ngọ Môn Đại Nội Huế
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <rect x="5" y="20" width="26" height="9" fill={primary} stroke={stroke} strokeWidth="2" />
          <rect x="11" y="13" width="14" height="7" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M9 13L18 8L27 13H9Z" fill={secondary} stroke={stroke} strokeWidth="2" />
          <path d="M16 29V24H20V29" fill="#FFFFFF" stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'Đồng Nai': // Thác Giang Điền & Bưởi Tân Triều
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M8 10H20V27H8V10Z" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M12 10V27M16 10V27" stroke={primary} strokeWidth="2" />
          <circle cx="25" cy="22" r="5.5" fill={secondary} stroke={stroke} strokeWidth="2" />
          <path d="M25 16L28 13" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Tây Ninh': // Núi Bà Đen & Cáp Treo
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M4 28L16 9L28 28H4Z" fill={secondary} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M18 28L25 17L32 28H18Z" fill={accent} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <line x1="6" y1="15" x2="29" y2="8" stroke={primary} strokeWidth="2" strokeDasharray="3 2" />
        </svg>
      );
    case 'Lâm Đồng': // Đồi Thông & Hoa Dã Quỳ Đà Lạt
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M14 7L7 17H11L6 25H22L17 17H21L14 7Z" fill={secondary} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <rect x="12.5" y="25" width="3" height="4" fill={stroke} />
          <circle cx="26" cy="13" r="4.5" fill={accent} stroke={stroke} strokeWidth="2" />
          <circle cx="26" cy="13" r="1.8" fill={primary} />
        </svg>
      );
    case 'Khánh Hòa': // Tháp Trầm Hương & Sóng Biển Nha Trang
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M14 26L16 10H20L22 26H14Z" fill={primary} stroke={stroke} strokeWidth="2" />
          <path d="M15 10C15 6 21 6 21 10" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M5 29C10 27 14 31 18 29C22 27 26 31 31 29" stroke={secondary} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'Quảng Ninh': // Hòn Trống Mái Vịnh Hạ Long
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M8 26L11 11L16 13L15 26H8Z" fill={secondary} stroke={stroke} strokeWidth="2" />
          <path d="M19 26L20 13L26 11L28 26H19Z" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M5 29C11 27 25 27 31 29" stroke={primary} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'Nghệ An': // Hoa Sen Làng Sen Quê Bác
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M18 8C14 14 14 21 18 25C22 21 22 14 18 8Z" fill={primary} stroke={stroke} strokeWidth="2" />
          <path d="M18 25C11 23 8 17 10 13C14 15 16 19 18 25Z" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M18 25C25 23 28 17 26 13C22 15 20 19 18 25Z" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M9 28H27" stroke={secondary} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'Thanh Hóa': // Cầu Hàm Rồng
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M5 25C10 13 26 13 31 25" stroke={primary} strokeWidth="3" fill="none" />
          <line x1="4" y1="25" x2="32" y2="25" stroke={stroke} strokeWidth="2.5" />
          <line x1="12" y1="18" x2="12" y2="25" stroke={stroke} strokeWidth="2" />
          <line x1="18" y1="16" x2="18" y2="25" stroke={stroke} strokeWidth="2" />
          <line x1="24" y1="18" x2="24" y2="25" stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'Tuyên Quang': // Cây Đa Tân Trào & Quảng Trường Nguyễn Tất Thành
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M7 20C7 12 13 8 18 8C23 8 29 12 29 20H7Z" fill={secondary} stroke={stroke} strokeWidth="2" />
          <path d="M16 20V29M20 20V29M11 20L13 28M25 20L23 28" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M5 29H31" stroke={primary} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'Phú Thọ': // Đền Hùng & Trống Đồng Đất Tổ
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M7 18L18 8L29 18H7Z" fill={primary} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <rect x="10" y="18" width="16" height="10" fill={accent} stroke={stroke} strokeWidth="2" />
          <circle cx="18" cy="23" r="3" fill={secondary} stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case 'Vĩnh Long': // Cầu Mỹ Thuận & Dừa Sáp / Vườn Trái Cây Cù Lao
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M13 8V26M23 8V26" stroke={primary} strokeWidth="2.6" strokeLinecap="round" />
          <path d="M5 23H31" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M13 10L6 23M13 10L18 23M23 10L18 23M23 10L30 23" stroke={accent} strokeWidth="1.5" />
          <path d="M5 29C11 27 25 27 31 29" stroke={secondary} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'An Giang': // Cây Thốt Nốt & Núi Cấm
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M5 28L14 15L23 28H5Z" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M24 28V14" stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M24 14L18 11M24 14L30 11M24 14L19 17M24 14L29 17" stroke={secondary} strokeWidth="2.3" strokeLinecap="round" />
        </svg>
      );
    case 'Đắk Lắk': // Nhà Rông Tây Nguyên & Cà Phê
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M18 5L9 20H27L18 5Z" fill={primary} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <rect x="12" y="20" width="12" height="6" fill={accent} stroke={stroke} strokeWidth="2" />
          <line x1="13" y1="26" x2="13" y2="30" stroke={stroke} strokeWidth="2.2" />
          <line x1="23" y1="26" x2="23" y2="30" stroke={stroke} strokeWidth="2.2" />
        </svg>
      );
    case 'Gia Lai': // Biển Hồ T'Nưng & Cồng Chiêng
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <circle cx="18" cy="16" r="8" fill={accent} stroke={stroke} strokeWidth="2.2" />
          <circle cx="18" cy="16" r="3" fill={primary} stroke={stroke} strokeWidth="1.8" />
          <path d="M6 28C11 26 15 30 18 28C21 26 25 30 30 28" stroke={secondary} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'Quảng Ngãi': // Núi Ấn Sông Trà & Cổng Tò Vò Lý Sơn
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M6 26C6 13 30 13 30 26H24C24 19 12 19 12 26H6Z" fill={primary} stroke={stroke} strokeWidth="2" />
          <path d="M4 29C11 27 25 27 32 29" stroke={secondary} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'Lai Châu': // Đỉnh Bạch Mộc Lương Tử & Ruộng Bậc Thang
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M5 24L15 9L23 20L27 14L32 24H5Z" fill={secondary} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M6 28Q18 24 30 28" stroke={accent} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'Đồng Tháp': // Hoa Sen Hồng Đồng Tháp Mười
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M18 7C14 14 14 21 18 25C22 21 22 14 18 7Z" fill={primary} stroke={stroke} strokeWidth="2" />
          <path d="M18 25C10 23 7 16 10 11C14 14 16 19 18 25Z" fill="#FF758F" stroke={stroke} strokeWidth="2" />
          <path d="M18 25C26 23 29 16 26 11C22 14 20 19 18 25Z" fill="#FF758F" stroke={stroke} strokeWidth="2" />
          <ellipse cx="18" cy="28" rx="10" ry="2.5" fill={secondary} stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'Lạng Sơn': // Hoa Hồi Xứ Lạng
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <circle cx="18" cy="18" r="9" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M18 9V27M9 18H27M11.6 11.6L24.4 24.4M24.4 11.6L11.6 24.4" stroke={primary} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="18" cy="18" r="2.5" fill={secondary} stroke={stroke} strokeWidth="1.5" />
        </svg>
      );
    case 'Điện Biên': // Tượng Đài Chiến Thắng Điện Biên Phủ
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <rect x="10" y="24" width="16" height="5" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M14 24L16 11H20L22 24H14Z" fill={primary} stroke={stroke} strokeWidth="2" />
          <path d="M18 6L19.2 9.2L22.5 9.5L20 11.5L20.8 14.8L18 13L15.2 14.8L16 11.5L13.5 9.5L16.8 9.2L18 6Z" fill={accent} stroke={stroke} strokeWidth="1.4" />
        </svg>
      );
    case 'Quảng Trị': // Cầu Hiền Lương Sông Bến Hải
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M5 23C10 14 26 14 31 23" stroke={primary} strokeWidth="2.8" fill="none" />
          <line x1="4" y1="23" x2="18" y2="23" stroke={accent} strokeWidth="3" />
          <line x1="18" y1="23" x2="32" y2="23" stroke={secondary} strokeWidth="3" />
          <path d="M5 28C11 26 25 26 31 28" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'Hà Tĩnh': // Núi Hồng Lĩnh & Sông Lam
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M5 24L13 11L19 20L24 13L31 24H5Z" fill={secondary} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M5 28C11 26 15 30 21 28C25 26 28 29 31 28" stroke={primary} strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      );
    case 'Ninh Bình': // Non Nước Tràng An & Thuyền Nan
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M7 23C7 14 15 11 18 18C21 11 29 14 29 23H7Z" fill={secondary} stroke={stroke} strokeWidth="2" />
          <path d="M10 26H26L23 29H13L10 26Z" fill={primary} stroke={stroke} strokeWidth="1.8" />
        </svg>
      );
    case 'Hưng Yên': // Nhãn Lồng Phố Hiến
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M18 7V15M18 15L12 20M18 15L24 20" stroke={secondary} strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="12" cy="23" r="4.5" fill={accent} stroke={stroke} strokeWidth="2" />
          <circle cx="24" cy="23" r="4.5" fill={accent} stroke={stroke} strokeWidth="2" />
          <circle cx="18" cy="26" r="4.5" fill={primary} stroke={stroke} strokeWidth="2" />
        </svg>
      );
    case 'Thái Nguyên': // Đồi Chè Tân Cương
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M4 27C9 19 18 19 23 27H4Z" fill={secondary} stroke={stroke} strokeWidth="2" />
          <path d="M14 27C19 17 27 17 32 27H14Z" fill={accent} stroke={stroke} strokeWidth="2" />
          <path d="M18 13C18 9 22 8 23 11C21 13 19 13 18 13Z" fill={primary} stroke={stroke} strokeWidth="1.6" />
        </svg>
      );
    case 'Lào Cai': // Đỉnh Fansipan
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M5 29L18 8L31 29H5Z" fill={secondary} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M14 15L18 8L22 15L18 13L14 15Z" fill="#FFFFFF" stroke={stroke} strokeWidth="1.5" />
          <path d="M18 5V8" stroke={primary} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'Sơn La': // Hoa Ban Trắng & Đồi Mộc Châu
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <circle cx="18" cy="11" r="4" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <circle cx="12" cy="16" r="4" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <circle cx="24" cy="16" r="4" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
          <circle cx="18" cy="16" r="2.5" fill={primary} />
          <path d="M6 28Q18 22 30 28" stroke={secondary} strokeWidth="3" strokeLinecap="round" />
        </svg>
      );
    case 'Bắc Ninh': // Nón Quai Thao Quan Họ
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <ellipse cx="18" cy="17" rx="11" ry="7" fill={accent} stroke={stroke} strokeWidth="2.2" />
          <circle cx="18" cy="17" r="3" fill={primary} stroke={stroke} strokeWidth="1.6" />
          <path d="M10 21C11 27 14 29 18 29C22 29 25 27 26 21" stroke={primary} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'Cao Bằng': // Thác Bản Giốc
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <rect x="6" y="10" width="24" height="16" rx="2" fill={secondary} stroke={stroke} strokeWidth="2" />
          <path d="M10 10V26M15 10V26M21 10V26M26 10V26" stroke="#FFFFFF" strokeWidth="2.2" />
          <path d="M5 29H31" stroke={primary} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'Cà Mau': // Mũi Tàu Đất Mũi Cà Mau
    default:
      return (
        <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
          <path d="M7 24L29 14L23 25H7Z" fill={primary} stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <line x1="18" y1="9" x2="18" y2="19" stroke={stroke} strokeWidth="2.2" />
          <path d="M18 9L25 11L18 13" fill={accent} stroke={stroke} strokeWidth="1.6" />
          <path d="M5 29C11 27 25 27 31 29" stroke={secondary} strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
}

// ==========================================
// SUB-COMPONENT: WINDING ROUTE SVG MAP
// ==========================================
function WindingRouteSvg({
  pathProgress = 0,
  startLoc = 'Hà Nội',
  endLoc = 'Đà Nẵng',
  skinObj,
  mapTheme,
  scenery,
  routeShape,
  breaksCount = 0,
  isBreak = false,
  height = 200,
  fullHeight = false
}) {
  const pathRef = useRef(null);
  const [vehiclePos, setVehiclePos] = useState({ x: 75, y: 138 });
  const [stopCoords, setStopCoords] = useState([]);
  const shape = routeShape || WINDING_ROUTE_SHAPES[0];
  const bg = mapTheme?.bgColor || '#FFFFFF';
  const trackBg = mapTheme?.trackBg || '#E2E8F0';
  const progressColor = mapTheme?.progressColor || '#70973F';
  const textColor = mapTheme?.textColor || '#0D0706';
  const markerBg = scenery?.markerBg || '#CECC93';
  const vColor = skinObj?.color || '#CA4A6B';
  const vTypeId = skinObj?.typeId || 'motorbike';

  useEffect(() => {
    setVehiclePos(shape.start);
  }, [shape]);

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) {
      setStopCoords([]);
      return;
    }
    const count = Math.max(0, Number(breaksCount) || 0);
    if (count === 0) {
      setStopCoords([]);
      return;
    }
    try {
      const totalLen = pathEl.getTotalLength();
      const computed = [];
      for (let i = 1; i <= count; i++) {
        const ratio = i / (count + 1);
        const pt = pathEl.getPointAtLength(totalLen * ratio);
        computed.push({ x: pt.x, y: pt.y });
      }
      setStopCoords(computed);
    } catch (e) {
      setStopCoords([]);
    }
  }, [shape, breaksCount]);

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;
    try {
      const totalLen = pathEl.getTotalLength();
      const clamped = Math.max(0, Math.min(1, pathProgress));
      const pt = pathEl.getPointAtLength(totalLen * clamped);
      setVehiclePos({ x: pt.x, y: pt.y });
    } catch (e) {
      setVehiclePos(shape.start);
    }
  }, [pathProgress, shape]);

  return (
    <div
      className={`w-full rounded-xl border-2 border-[#0D0706] overflow-hidden relative ${
        fullHeight ? 'h-full flex-1 flex flex-col justify-center' : ''
      }`}
      style={{ backgroundColor: bg }}
    >
      <svg
        viewBox="0 0 680 185"
        className={`w-full block ${fullHeight ? 'h-full' : ''}`}
        style={fullHeight ? undefined : { height: `${height}px` }}
        preserveAspectRatio="xMidYMid meet"
      >

                {/* Hiệu ứng Tuyết Rơi & Cây Thông Noel khi dùng Giao Diện Đêm Tuyết Giáng Sinh */}
        {mapTheme?.id === 'map-noel-snow' && (
          <g>
            {[, [120, 40], [210, 22], [295, 35], [385, 20], [460, 42], [550, 26], [630, 38],
, [185, 162], [275, 150], [370, 165], [450, 152], [580, 160]
            ].map(([cx, cy], idx) => (
              <circle key={idx} cx={cx} cy={cy} r={idx % 2 === 0 ? 2.8 : 1.8} fill="#FFFFFF" opacity="0.85" />
            ))}
            {/* Cây thông Noel góc trái trên & góc phải dưới */}
            <g transform="translate(150, 32)">
              <polygon points="0,-16 -12,2 12,2" fill="#15803D" stroke="#0D0706" strokeWidth="1.8" />
              <polygon points="0,-8 -15,12 15,12" fill="#16A34A" stroke="#0D0706" strokeWidth="1.8" />
              <rect x="-3" y="12" width="6" height="6" fill="#78350F" />
              <circle cx="0" cy="-17" r="3" fill="#FACC15" />
              <circle cx="-4" cy="4" r="1.8" fill="#EF4444" />
              <circle cx="5" cy="8" r="1.8" fill="#FACC15" />
            </g>
            <g transform="translate(525, 148)">
              <polygon points="0,-16 -12,2 12,2" fill="#15803D" stroke="#0D0706" strokeWidth="1.8" />
              <polygon points="0,-8 -15,12 15,12" fill="#16A34A" stroke="#0D0706" strokeWidth="1.8" />
              <rect x="-3" y="12" width="6" height="6" fill="#78350F" />
              <circle cx="0" cy="-17" r="3" fill="#FACC15" />
              <circle cx="4" cy="3" r="1.8" fill="#EF4444" />
              <circle cx="-5" cy="8" r="1.8" fill="#38BDF8" />
            </g>
          </g>
        )}

        {/* Subtle topographic grid lines */}
        <g opacity="0.12" stroke={textColor} strokeWidth="1">
          <line x1="0" y1="46" x2="680" y2="46" />
          <line x1="0" y1="92" x2="680" y2="92" />
          <line x1="0" y1="138" x2="680" y2="138" />
          <line x1="170" y1="0" x2="170" y2="185" />
          <line x1="340" y1="0" x2="340" y2="185" />
          <line x1="510" y1="0" x2="510" y2="185" />
        </g>

        {/* Base winding road outline */}
        <path
          d={shape.d}
          fill="none"
          stroke="#0D0706"
          strokeWidth="18"
          strokeLinecap="round"
        />
        <path
          ref={pathRef}
          d={shape.d}
          fill="none"
          stroke={trackBg}
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Completed progress path */}
        <path
          d={shape.d}
          fill="none"
          stroke={progressColor}
          strokeWidth="17"
          strokeLinecap="round"
          opacity="0.32"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - Math.max(0, Math.min(100, pathProgress * 100))}
        />
        <path
          d={shape.d}
          fill="none"
          stroke={progressColor}
          strokeWidth="12.5"
          strokeLinecap="round"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - Math.max(0, Math.min(100, pathProgress * 100))}
        />

        {/* Dashed center line (ahead section remains dashed) */}
        <path
          d={shape.d}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeDasharray="8 8"
          strokeLinecap="round"
          opacity="0.9"
        />

        {/* Bold solid center highlight on completed segment */}
        <path
          d={shape.d}
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="3.5"
          strokeLinecap="round"
          opacity="0.95"
          pathLength="100"
          strokeDasharray="100"
          strokeDashoffset={100 - Math.max(0, Math.min(100, pathProgress * 100))}
        />

        {/* Exact N Intermediate Rest Stops at i / (N + 1) along SVG curve */}
        {stopCoords.map((st, idx) => (
          <g key={idx} transform={`translate(${st.x}, ${st.y})`}>
            <circle r="9" fill="#CECC93" stroke="#0D0706" strokeWidth="3" />
          </g>
        ))}

        {/* Start Marker */}
        <g transform={`translate(${shape.start.x}, ${shape.start.y})`}>
          <circle r="9" fill="#70973F" stroke="#0D0706" strokeWidth="3" />
          <rect
            x="-62.5"
            y="14"
            width="125"
            height="26"
            rx="7"
            fill="#FFFFFF"
            stroke="#0D0706"
            strokeWidth="2.5"
          />
          <text
            x="0"
            y="31"
            textAnchor="middle"
            fontSize="11"
            fontWeight="900"
            fill="#1D3412"
          >
            {startLoc}
          </text>
        </g>

        {/* End Marker */}
        <g transform={`translate(${shape.end.x}, ${shape.end.y})`}>
          <circle r="9" fill="#CA4A6B" stroke="#0D0706" strokeWidth="3" />
          <rect
            x="-62.5"
            y="-40"
            width="125"
            height="26"
            rx="7"
            fill="#FFFFFF"
            stroke="#0D0706"
            strokeWidth="2.5"
          />
          <text
            x="0"
            y="-23"
            textAnchor="middle"
            fontSize="11"
            fontWeight="900"
            fill="#CA4A6B"
          >
            {endLoc}
          </text>
        </g>

        {/* Compact Vehicle Icon Riding Directly Along Route */}
        <g transform={`translate(${vehiclePos.x}, ${vehiclePos.y})`}>
          {isBreak && (
            <g transform="translate(0, -44)">
              <rect
                x="-76"
                y="-12"
                width="152"
                height="22"
                rx="6"
                fill="#CECC93"
                stroke="#0D0706"
                strokeWidth="2.2"
              />
              <polygon
                points="-5,10 5,10 0,16"
                fill="#0D0706"
              />
              <text
                x="0"
                y="3"
                textAnchor="middle"
                fontSize="9.5"
                fontWeight="900"
                fill="#0D0706"
              >
                ☕ TRẠM DỪNG CHÂN • Zzz
              </text>
            </g>
          )}
          <g id="active-study-vehicle-icon"
            transform="translate(-24, -29) scale(0.75)"
            style={{ filter: 'drop-shadow(0px 0px 2px #FFFFFF) drop-shadow(0px 0px 3px #FFFFFF)' }}
          >
            <VehicleSvgIcon typeId={vTypeId} skinId={skinObj?.id} color={vColor} size={64} />
          </g>
        </g>
      </svg>
    </div>
  );
}

// ==========================================
// SUB-COMPONENT: ACTIVE STUDY SCREEN
// ==========================================
function ActiveStudyScreen({
  pausedByInfo = null, setPausedByInfo,
  strictFocusMode = false,
  startLoc,
  endLoc,
  vehicleType,
  vehicleSkin,
  mapTheme,
  scenery,
  routeShape,
  totalStudySeconds,
  studySecondsElapsed,
  timerPhase,
  breakSecondsRemaining,
  breaksCount,
  breakDurationMins,
  completedBreaks,
  isTimerRunning,
  setIsTimerRunning,
  playTripSound,
  onEndEarly,
  tripMode,
  groupRoom,
  user
}) {
  // Prioritize host's groupRoom vehicle, skin, map theme, and scenery during group trips
  const resolvedVehicleType =
    tripMode === 'group' && groupRoom?.vehicleTypeId
      ? VEHICLE_TYPES.find(t => t.id === groupRoom.vehicleTypeId) || vehicleType
      : vehicleType;
  const resolvedVehicleSkin =
    tripMode === 'group' && groupRoom?.selectedSkinId
      ? VEHICLE_SKINS_DATA.find(s => s.id === groupRoom.selectedSkinId) || vehicleSkin
      : vehicleSkin;
  const resolvedMapTheme =
    tripMode === 'group' && groupRoom?.mapThemeId
      ? MAP_THEMES.find(m => m.id === groupRoom.mapThemeId) || mapTheme
      : mapTheme;
  const resolvedScenery =
    tripMode === 'group' && groupRoom?.sceneryId
      ? STUDY_SCENERIES.find(sc => sc.id === groupRoom.sceneryId) || scenery
      : scenery;

  const isLight = resolvedScenery?.isLight;
  const cardClass = resolvedScenery?.cardClass || 'bg-white text-[#0D0706] border-[#0D0706]';
  const subBoxClass = resolvedScenery?.subBoxClass || 'bg-[#CECC93]/45 text-[#1D3412] border-[#0D0706]';
  const subBoxAltClass = resolvedScenery?.subBoxAltClass || 'bg-[#FCE7F3] text-[#1D3412] border-[#0D0706]';
  const titleColorClass = resolvedScenery?.titleColorClass || 'text-[#1D3412]';
  const mutedTextClass = resolvedScenery?.mutedTextClass || 'text-gray-600';
  const timerTextClass = resolvedScenery?.timerTextClass || 'text-[#1D3412]';
  const accentTextClass = resolvedScenery?.accentTextClass || 'text-[#CA4A6B]';

  const remainingStudySecs = Math.max(0, totalStudySeconds - studySecondsElapsed);
  const displaySecs = timerPhase === 'break' ? breakSecondsRemaining : remainingStudySecs;
  const mins = String(Math.floor(displaySecs / 60)).padStart(2, '0');
  const secs = String(displaySecs % 60).padStart(2, '0');
  const progressRatio = totalStudySeconds > 0 ? Math.min(1, studySecondsElapsed / totalStudySeconds) : 0;
  const progressPct = Math.round(progressRatio * 100);
  const breaksRemaining = Math.max(0, breaksCount - completedBreaks);
  const totalBreakSecs = Math.max(1, (Number(breakDurationMins) || 5) * 60);
  const breakRemainingRatio = timerPhase === 'break' ? Math.max(0, Math.min(1, breakSecondsRemaining / totalBreakSecs)) : 0;
    // === CHAT NHANH REALTIME KHI TẠM DỪNG (CHỈ DÀNH CHO HỌC NHÓM) ===
  const QUICK_CHAT_OPTIONS = ['sao dzợ', 'oke', 'có việc xí', 'Chờ xí'];
  const [chatMessages, setChatMessages] = useState([]);
  const [hasSentThisPause, setHasSentThisPause] = useState(false);
  const [hasMoreMembersBelow, setHasMoreMembersBelow] = useState(false);
  const [hasMoreChatBelow, setHasMoreChatBelow] = useState(false);
  const membersListRef = useRef(null);
  const chatListRef = useRef(null);
  const chatChannelRef = useRef(null);
  const syncChannelRef = useRef(null);

  // Mở lại quyền chọn 1 trong 4 câu mỗi lần bắt đầu đợt Tạm Dừng mới
  useEffect(() => {
    if (!isTimerRunning) {
      setHasSentThisPause(false);
    }
  }, [isTimerRunning]);

  // Kiểm tra thanh cuộn danh sách thành viên (> 2 người)
  useEffect(() => {
    const el = membersListRef.current;
    if (!el) return;
    setHasMoreMembersBelow(el.scrollHeight > el.clientHeight + 2);
  }, [groupRoom?.members]);

  // Kiểm tra thanh cuộn khung tin nhắn
  useEffect(() => {
    const el = chatListRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    setHasMoreChatBelow(false);
  }, [chatMessages]);

  // Kết nối kênh Realtime Broadcast riêng của phòng nhóm
  useEffect(() => {
    if (tripMode !== 'group' || !groupRoom?.code) return;

    const channel = supabase.channel(`quick-chat-${groupRoom.code}`, {
      config: { broadcast: { self: true } }
    });

    channel
      .on('broadcast', { event: 'quick_chat' }, ({ payload }) => {
        if (!payload?.text) return;
        setChatMessages((prev) => [
          ...prev,
          {
            id: payload.id || `${Date.now()}-${Math.random()}`,
            senderId: payload.senderId,
            senderName: payload.senderName || 'Thành viên',
            text: payload.text
          }
        ]);
        if (playTripSound) playTripSound('resume_study');
      })
      .subscribe();

    chatChannelRef.current = channel;
    return () => {
      supabase.removeChannel(channel);
      chatChannelRef.current = null;
    };
  }, [tripMode, groupRoom?.code]);

    // Kênh Realtime Broadcast đồng bộ Tạm Dừng / Tiếp Tục (0.1s, không bao giờ lỗi)
  useEffect(() => {
    if (tripMode !== 'group' || !groupRoom?.code) return;

    const syncChannel = supabase.channel(`group-sync-${groupRoom.code}`, {
      config: { broadcast: { self: false } }
    });

    syncChannel
      .on('broadcast', { event: 'pause_state' }, ({ payload }) => {
        if (payload?.paused) {
          setIsTimerRunning(false);
          if (setPausedByInfo) {
            setPausedByInfo({ id: payload.userId, name: payload.userName || 'Một thành viên' });
          }
          if (playTripSound) playTripSound('pause');
        } else {
          setIsTimerRunning(true);
          if (setPausedByInfo) setPausedByInfo(null);
          if (playTripSound) playTripSound('unpause');
        }
      })
      .subscribe();

    syncChannelRef.current = syncChannel;
    return () => {
      supabase.removeChannel(syncChannel);
      syncChannelRef.current = null;
    };
  }, [tripMode, groupRoom?.code]);

  const handleSendQuickChat = async (text) => {
    if (hasSentThisPause || !chatChannelRef.current) return;
    setHasSentThisPause(true);

    const msgPayload = {
      id: `${Date.now()}-${user?.id || Math.random()}`,
      senderId: user?.id || user?.name,
      senderName: user?.name || 'Bạn',
      text
    };

    await chatChannelRef.current.send({
      type: 'broadcast',
      event: 'quick_chat',
      payload: msgPayload
    });
  };

    const [distractedModalOpen, setDistractedModalOpen] = useState(false);
    const [, setFsTick] = useState(0);
    useEffect(() => {
      const onFsChange = () => setFsTick((n) => n + 1);
      document.addEventListener('fullscreenchange', onFsChange);
      return () => document.removeEventListener('fullscreenchange', onFsChange);
    }, []);

  useEffect(() => {
    if (!strictFocusMode) return;

    const handleVisibilityChange = () => {
      if (document.hidden && isTimerRunning && timerPhase === 'study') {
        const myId = user?.id || user?.name;
        const myName = user?.name || 'Thành viên';
        setIsTimerRunning(false);
        if (setPausedByInfo) setPausedByInfo({ id: myId, name: myName });
        if (playTripSound) playTripSound('pause');
        setDistractedModalOpen(true);

        if (tripMode === 'group' && groupRoom?.code) {
                  syncChannelRef.current?.send({
          type: 'broadcast',
          event: 'pause_state',
          payload: { paused: true, userId: myId, userName: myName }
        });
          supabase
            .from('rooms')
            .update({
              status: 'paused',
              paused_by_id: myId,
              paused_by_name: myName
            })
            .eq('code', groupRoom.code)
            .then();
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [strictFocusMode, isTimerRunning, timerPhase, tripMode, groupRoom?.code, user]);

    const pipVideoRef = useRef(null);
  const pipCanvasRef = useRef(null);
  const [isPipActive, setIsPipActive] = useState(false);

  const pipCachedVehicleImgRef = useRef({ key: '', img: null });

  useEffect(() => {
    if (!isPipActive || !pipCanvasRef.current) return;
    const canvas = pipCanvasRef.current;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    // 1. Nền chính của PiP là màu Giao diện Bản đồ (resolvedMapTheme) -> giống y hệt bản đồ chính!
    const mapBg = resolvedMapTheme?.bgColor || '#FFFFFF';
    const isMapDark = ['#0B192C', '#0F172A', '#1E1B4B', '#18181B', '#1E3A2F'].includes(mapBg);
    const mapTextColor = resolvedMapTheme?.textColor || (isMapDark ? '#FFFBEB' : '#1D3412');
    const roadBg = resolvedMapTheme?.trackBg || '#E2E8F0';
    const roadProgress = resolvedMapTheme?.progressColor || '#70973F';

    ctx.fillStyle = mapBg;
    ctx.fillRect(0, 0, W, H);

    // Lưới tọa độ mờ
    ctx.strokeStyle = isMapDark ? 'rgba(255,255,255,0.08)' : 'rgba(13,7,6,0.06)';
    ctx.lineWidth = 1;
    for (let gx = 40; gx < W; gx += 48) {
      ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
    }
    for (let gy = 40; gy < H; gy += 48) {
      ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    }

    if (resolvedMapTheme?.id === 'map-noel-snow') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      [[75, 165], [190, 145], [330, 155], [470, 140], [575, 175], [240, 295], [420, 285]].forEach(([sx, sy]) => {
        ctx.beginPath(); ctx.arc(sx, sy, 3.2, 0, Math.PI * 2); ctx.fill();
      });
    }

    ctx.strokeStyle = '#0D0706';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    // 2. Nhãn trạng thái & Phần trăm
    const pillColor = timerPhase === 'study' ? '#70973F' : '#CA4A6B';
    ctx.fillStyle = pillColor;
    ctx.beginPath();
    ctx.roundRect(24, 18, 224, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.fillText(timerPhase === 'study' ? '🚗 ĐANG TẬP TRUNG' : '☕ ĐANG NGHỈ TRẠM', 38, 40);

    ctx.fillStyle = '#CECC93';
    ctx.beginPath();
    ctx.roundRect(W - 110, 18, 86, 34, 10);
    ctx.fill();
    ctx.fillStyle = '#0D0706';
    ctx.font = '900 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${progressPct}%`, W - 67, 40);
    ctx.textAlign = 'left';

    // 3. Thẻ Đồng hồ nhỏ gọn mang đúng màu của Cảnh quan (resolvedScenery)
    const sceneryBg = resolvedScenery?.previewBg || '#FFFFFF';
    const isSceneryDark = !resolvedScenery?.isLight;
    const sceneryTextColor = isSceneryDark ? '#FFFBEB' : '#1D3412';

    const boxW = 280;
    const boxX = (W - boxW) / 2;

    ctx.fillStyle = sceneryBg;
    ctx.beginPath();
    ctx.roundRect(boxX, 62, boxW, 82, 14);
    ctx.fill();
    ctx.strokeStyle = '#0D0706';
    ctx.lineWidth = 3;
    ctx.stroke();

    const pipMins = String(Math.floor(displaySecs / 60)).padStart(2, '0');
    const pipSecs = String(displaySecs % 60).padStart(2, '0');
    ctx.fillStyle = sceneryTextColor;
    ctx.font = '900 66px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${pipMins}:${pipSecs}`, W / 2, 125);
    ctx.textAlign = 'left';

    // 4. Cung đường uốn lượn & Trạm nghỉ
    const p0 = { x: 85, y: 278 };
    const p1 = { x: 245, y: 178 };
    const p2 = { x: 400, y: 315 };
    const p3 = { x: 555, y: 212 };

    const getPointAt = (st) => {
      const smt = 1 - st;
      return {
        x: smt * smt * smt * p0.x + 3 * smt * smt * st * p1.x + 3 * smt * st * st * p2.x + st * st * st * p3.x,
        y: smt * smt * smt * p0.y + 3 * smt * smt * st * p1.y + 3 * smt * st * st * p2.y + st * st * st * p3.y
      };
    };

    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0D0706';
    ctx.lineWidth = 28;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    ctx.stroke();

    ctx.strokeStyle = roadBg;
    ctx.lineWidth = 20;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    ctx.stroke();

    const t = Math.min(1, Math.max(0, progressPct / 100));
    if (t > 0) {
      ctx.save();
      ctx.strokeStyle = roadProgress;
      ctx.lineWidth = 20;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      const steps = Math.max(2, Math.round(t * 60));
      for (let i = 1; i <= steps; i++) {
        const pt = getPointAt((t * i) / steps);
        ctx.lineTo(pt.x, pt.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.setLineDash([12, 12]);
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.bezierCurveTo(p1.x, p1.y, p2.x, p2.y, p3.x, p3.y);
    ctx.stroke();
    ctx.restore();

    const countStops = Math.max(0, Number(breaksCount) || 0);
    if (countStops > 0) {
      for (let s = 1; s <= countStops; s++) {
        const sp = getPointAt(s / (countStops + 1));
        ctx.fillStyle = '#CECC93';
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0D0706';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }

    ctx.fillStyle = '#70973F';
    ctx.beginPath(); ctx.arc(p0.x, p0.y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0D0706'; ctx.lineWidth = 3.5; ctx.stroke();

    ctx.fillStyle = '#CA4A6B';
    ctx.beginPath(); ctx.arc(p3.x, p3.y, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#0D0706'; ctx.lineWidth = 3.5; ctx.stroke();

    ctx.fillStyle = mapTextColor;
    ctx.font = '900 15px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(startLoc, p0.x, p0.y + 32);
    ctx.fillText(endLoc, p3.x, p3.y - 22);
    ctx.textAlign = 'left';

    // 5. VẼ CHIẾC XE THẬT (Nối chuỗi namespace để không bao giờ bị lỗi SVG)
    const carPt = getPointAt(t);
    const liveSvgEl = document.querySelector('#active-study-vehicle-icon svg');
    if (liveSvgEl) {
      const currentKey = `${resolvedVehicleSkin?.id || ''}-${resolvedVehicleSkin?.color || ''}`;
      if (pipCachedVehicleImgRef.current.key !== currentKey || !pipCachedVehicleImgRef.current.img) {
        const clonedSvg = liveSvgEl.cloneNode(true);
        const svgNs = 'http://' + 'www.w3.org/2000/svg';
        clonedSvg.setAttribute('xmlns', svgNs);
        clonedSvg.setAttribute('width', '64');
        clonedSvg.setAttribute('height', '64');
        const svgStr = new XMLSerializer().serializeToString(clonedSvg);
        const img = new Image();
        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
        pipCachedVehicleImgRef.current = { key: currentKey, img };
      }
      const cachedImg = pipCachedVehicleImgRef.current.img;
      if (cachedImg && cachedImg.complete && cachedImg.naturalWidth > 0) {
        ctx.drawImage(cachedImg, carPt.x - 26, carPt.y - 40, 52, 52);
      }
    }
  }, [isPipActive, displaySecs, timerPhase, startLoc, endLoc, progressPct, resolvedMapTheme, resolvedScenery, resolvedVehicleSkin, breaksCount]);

  const togglePictureInPicture = async () => {
    try {
      if (document.pictureInPictureElement) {
        await document.exitPictureInPicture();
        setIsPipActive(false);
        return;
      }
      const canvas = pipCanvasRef.current;
      const video = pipVideoRef.current;
      if (!canvas || !video) return;

      // Vẽ ngay khung hình đầu tiên để trình duyệt nhận diện video
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFDF9';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const stream = canvas.captureStream(10);
      video.srcObject = stream;
      await video.play();

      if (video.readyState < 1) {
        await new Promise((resolve) => {
          video.onloadedmetadata = resolve;
        });
      }

      await video.requestPictureInPicture();
      setIsPipActive(true);

      video.onleavepictureinpicture = () => {
        setIsPipActive(false);
      };
    } catch (err) {
      alert('Lỗi mở cửa sổ nổi: ' + (err?.message || 'Trình duyệt chưa hỗ trợ'));
    }
  };

  return (
    <div
      className={`w-full rounded-3xl border-3 border-[#0D0706] p-3 md:p-4 flex flex-col gap-2.5 transition-all ${
        isLight ? 'text-[#0D0706]' : 'text-white'
      }`}
      style={resolvedScenery?.containerStyle}
    >
      {/* 1. Top Status Bar */}
      {strictFocusMode &&
        tripMode === 'group' &&
        groupRoom?.hostId !== user?.id &&
        !document.fullscreenElement && (
          <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
            <div className="bg-[#FFFDF9] border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-sm w-full p-6 text-center space-y-4">
              <div className="text-4xl">🛡️</div>
              <h3 className="font-black text-xl text-[#1D3412] uppercase font-zine-display">
                CHẾ ĐỘ CHỐNG XAO NHÃNG ĐANG BẬT
              </h3>
              <p className="text-xs font-bold text-[#0D0706] leading-relaxed">
                Trưởng đoàn đã bật chế độ khóa tab nghiêm túc. Bạn bắt buộc phải mở Toàn màn hình để tham gia chuyến xe cùng cả nhóm!
              </p>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await document.documentElement.requestFullscreen();
                  } catch (e) {}
                }}
                className="cursor-pointer w-full bg-[#CA4A6B] hover:bg-[#b03c5a] text-white font-black text-xs py-3.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase"
              >
                🛡️ BẬT TOÀN MÀN HÌNH &amp; VÀO HỌC
              </button>
            </div>
          </div>
        )}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#0D0706]/30 pb-2">
        <div className="flex items-center gap-2 flex-wrap">
          {tripMode === 'group' && groupRoom?.name && (
            <span className="bg-[#CECC93] text-[#0D0706] px-3 py-1 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] font-black text-xs uppercase -rotate-1 flex items-center gap-1.5">
              🚩 {groupRoom.name}
            </span>
          )}
          <span
            className={`px-3 py-1 rounded-xl border-2 border-[#0D0706] font-black text-xs uppercase shadow-[2px_2px_0px_#0D0706] ${
              timerPhase === 'break'
                ? 'bg-[#CECC93] text-[#0D0706]'
                : 'bg-[#70973F] text-white'
            }`}
          >
            {timerPhase === 'break' ? '☕ ĐANG NGHỈ TRẠM' : '🚀 ĐANG TẬP TRUNG'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {!strictFocusMode && (
            <button
              type="button"
              onClick={togglePictureInPicture}
              title={isPipActive ? 'Đóng cửa sổ nổi' : 'Thu nhỏ nổi (Picture-in-Picture)'}
              className={`cursor-pointer p-2 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] transition-colors ${
                isPipActive ? 'bg-[#70973F] text-white' : 'bg-white hover:bg-[#CECC93]/50 text-[#0D0706]'
              }`}
            >
              <PictureInPicture2 className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              if (document.pictureInPictureElement) {
                document.exitPictureInPicture().catch(() => {});
              }
              onEndEarly();
            }}
            className="cursor-pointer bg-[#CA4A6B] hover:bg-[#b03c5a] text-white font-black text-xs px-3.5 py-1.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase"
          >
            Kết Thúc Chuyến Đi Sớm
          </button>
        </div>
      </div>

      {/* 2. Centered Countdown Timer Area (Directly Below Top Bar) */}
      <div className={`border-3 rounded-2xl px-4 py-1 flex flex-col items-center justify-center text-center gap-0.5 transition-colors ${cardClass}`}>
        {timerPhase === 'break' && (
          <span className="bg-[#CECC93] text-[#0D0706] text-[10px] font-black px-3 py-0.5 rounded-lg border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase tracking-wide">
            ☕ ĐANG NGHỈ GIẢI LAO TẠI TRẠM
          </span>
        )}

        <div className={`text-5xl md:text-6xl font-black font-zine-display tracking-wider leading-none ${timerTextClass}`}>
          {mins}:{secs}
        </div>

        {timerPhase === 'break' ? (
          <div className="w-full max-w-md space-y-0.5">
            <div className="w-full h-2 bg-black/15 rounded-full border-2 border-[#0D0706] overflow-hidden">
              <div
                className="h-full bg-[#70973F] transition-all duration-500"
                style={{ width: `${Math.round(breakRemainingRatio * 100)}%` }}
              />
            </div>
            <p className={`text-[10px] font-bold ${mutedTextClass}`}>
              Thư giãn mắt nhé, xe sẽ tự chạy tiếp khi hết giờ!
            </p>
          </div>
        ) : (
          <p className={`text-[11px] font-extrabold ${accentTextClass}`}>
            Hoàn thành {progressPct}% • Trạm nghỉ còn lại: {breaksRemaining}
          </p>
        )}
      </div>

      {/* 3. Middle Map & Passengers Area (Khóa cứng chiều cao để không bao giờ giật khung) */}
      {tripMode === 'group' && groupRoom && groupRoom.members?.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch lg:h-[275px]">
          {/* Left Column (10/12 cols): Route Map */}
          <div className="lg:col-span-10 flex flex-col h-full min-h-0">
            <div className={`p-2 rounded-2xl border-2 h-full flex flex-col justify-center overflow-hidden transition-colors ${cardClass}`}>
              <WindingRouteSvg
                pathProgress={progressRatio}
                startLoc={startLoc}
                endLoc={endLoc}
                skinObj={resolvedVehicleSkin}
                mapTheme={resolvedMapTheme}
                scenery={resolvedScenery}
                routeShape={routeShape}
                breaksCount={breaksCount}
                isBreak={timerPhase === 'break'}
                height={245}
              />
            </div>
          </div>

          {/* Right Column (2/12 cols): 2 Ô cố định chiều cao */}
          <div className="lg:col-span-2 flex flex-col gap-2 h-full min-h-0 overflow-hidden">
            {/* Ô 1: DANH SÁCH HÀNH KHÁCH (Cố định chiều cao 102px, hiện max 2 tên) */}
            <div className={`p-2 rounded-2xl border-2 h-[102px] shrink-0 flex flex-col gap-1 transition-colors relative overflow-hidden ${cardClass}`}>
              <div className="flex items-center justify-between gap-1 border-b border-current/20 pb-1 shrink-0">
                <p className={`text-[10px] font-black uppercase flex items-center gap-1 leading-tight ${accentTextClass}`}>
                  <Users className="w-3 h-3 shrink-0" /> Hành Khách ({groupRoom.members.length})
                </p>
              </div>

              <div
                ref={membersListRef}
                onScroll={(e) => {
                  const el = e.currentTarget;
                  setHasMoreMembersBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
                }}
                className="flex-1 min-h-0 space-y-1 overflow-y-auto pr-0.5"
              >
                {groupRoom.members.map((m, i) => {
                  const studyVibes = [
                    '👨‍✈️ Tài xế — Cấm ngủ gật!',
                    '🔥 Cày deadline sấp mặt',
                    '🧠 Não chạy 200%',
                    '👀 Dán mắt tài liệu',
                    '⚡ Nạp caffeine tăng tốc'
                  ];
                  const breakVibes = [
                    '🧋 Tấp lề làm trà sữa',
                    '🧘 Vươn vai chống mỏi',
                    '🍪 Nạp năng lượng'
                  ];
                  const vibeText =
                    timerPhase === 'break'
                      ? breakVibes[i % breakVibes.length]
                      : m.isHost
                      ? studyVibes[0]
                      : studyVibes[(i % (studyVibes.length - 1)) + 1];

                  return (
                    <div
                      key={m.id || i}
                      className={`px-2 py-0.5 rounded-lg border flex flex-col ${subBoxClass}`}
                    >
                      <span className="font-black text-[10px] truncate leading-tight">
                        {m.isHost ? '👑' : '🎒'} {m.name}
                      </span>
                      <span className="font-bold opacity-85 text-[8.5px] truncate leading-tight">
                        {vibeText}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Badge nổi đè ở đáy ô (không làm thay đổi chiều cao khung) */}
              {hasMoreMembersBelow && (
                <div className="pointer-events-none absolute bottom-1 left-2 right-2 text-center">
                  <span className="inline-block text-[8px] font-black uppercase bg-[#CECC93] text-[#0D0706] px-2 py-0.5 rounded border border-[#0D0706] shadow-[1px_1px_0px_#0D0706]">
                    ↓ Cuộn xem thêm
                  </span>
                </div>
              )}
            </div>

            {/* Ô 2: TRẠM CHAT NHANH (Chiếm trọn phần chiều cao còn lại, không bao giờ phình to) */}
            <div className={`p-2 rounded-2xl border-2 flex-1 min-h-0 flex flex-col justify-between gap-1 transition-colors relative overflow-hidden ${cardClass}`}>
              <div className="flex items-center justify-between border-b border-current/20 pb-1 shrink-0">
                <p className={`text-[10px] font-black uppercase leading-tight ${accentTextClass}`}>
                  💬 Chat Nhanh
                </p>
                {!isTimerRunning && (
                  <span className="text-[8px] font-black px-1.5 py-0.5 rounded bg-[#CA4A6B] text-white uppercase leading-none">
                    Tạm dừng
                  </span>
                )}
              </div>

              {/* Vùng cuộn lịch sử tin nhắn (co giãn linh hoạt bên trong ô cố định) */}
              <div className="relative flex-1 min-h-0 flex flex-col">
                <div
                  ref={chatListRef}
                  onScroll={(e) => {
                    const el = e.currentTarget;
                    setHasMoreChatBelow(el.scrollTop + el.clientHeight < el.scrollHeight - 4);
                  }}
                  className="flex-1 min-h-0 overflow-y-auto space-y-1 pr-0.5"
                >
                  {chatMessages.length === 0 ? (
                    <p className={`text-[9px] font-bold italic text-center py-2 ${mutedTextClass}`}>
                      {isTimerRunning
                        ? 'Chỉ mở chat khi tạm dừng xe...'
                        : 'Chọn 1 câu bên dưới để nhắn cả xe!'}
                    </p>
                  ) : (
                    chatMessages.map((msg) => {
                      const isMe = msg.senderId === (user?.id || user?.name);
                      return (
                        <div
                          key={msg.id}
                          className={`px-2 py-0.5 rounded-lg border text-[9px] leading-tight ${
                            isMe ? subBoxAltClass : subBoxClass
                          }`}
                        >
                          <span className="font-black block text-[8px] opacity-80 truncate">
                            {isMe ? 'Bạn' : msg.senderName}:
                          </span>
                          <span className="font-extrabold break-words">{msg.text}</span>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Nút nổi đè báo có tin nhắn mới ở dưới (không đẩy chiều cao khung) */}
                {hasMoreChatBelow && (
                  <button
                    type="button"
                    onClick={() => {
                      if (chatListRef.current) {
                        chatListRef.current.scrollTop = chatListRef.current.scrollHeight;
                      }
                    }}
                    className="cursor-pointer absolute bottom-0.5 left-0 right-0 mx-auto w-fit text-[8px] font-black bg-[#CECC93] text-[#0D0706] px-2 py-0.5 rounded border border-[#0D0706] shadow-[1px_1px_0px_#0D0706]"
                  >
                    ↓ Tin mới ở dưới
                  </button>
                )}
              </div>

              {/* 4 CÂU THOẠI NHANH (Khóa gọn chiều cao ở đáy ô Chat khi tạm dừng) */}
              {!isTimerRunning && !hasSentThisPause && (
                <div className="grid grid-cols-2 gap-1 pt-1 border-t border-current/20 shrink-0">
                  {QUICK_CHAT_OPTIONS.map((phrase) => (
                    <button
                      key={phrase}
                      type="button"
                      onClick={() => handleSendQuickChat(phrase)}
                      className="cursor-pointer bg-[#CECC93] hover:bg-[#CA4A6B] hover:text-white text-[#0D0706] font-black text-[9px] leading-tight py-1 px-1 rounded-md border border-[#0D0706] shadow-[1px_1px_0px_#0D0706] text-center whitespace-nowrap transition-colors"
                    >
                      {phrase}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Solo Mode: 100% Full-Width Compact Route Map */
        <div className={`w-full p-2 rounded-2xl border-2 transition-colors ${cardClass}`}>
          <WindingRouteSvg
            pathProgress={progressRatio}
            startLoc={startLoc}
            endLoc={endLoc}
            skinObj={resolvedVehicleSkin}
            mapTheme={resolvedMapTheme}
            scenery={resolvedScenery}
            routeShape={routeShape}
            breaksCount={breaksCount}
            isBreak={timerPhase === 'break'}
            height={245}
          />
        </div>
      )}

      {/* 4. Bottom Control Bar: Chỉ người đã bấm Tạm Dừng mới được bấm Tiếp Tục */}
      <div className="flex justify-center">
        {!isTimerRunning &&
        tripMode === 'group' &&
        pausedByInfo?.id &&
        pausedByInfo.id !== (user?.id || user?.name) ? (
          <div className="bg-[#CECC93]/70 text-[#0D0706] font-black text-xs md:text-sm py-2.5 px-6 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase flex items-center justify-center gap-2">
            <span>⏳ Đang chờ {pausedByInfo.name} tiếp tục chuyến xe...</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={async () => {
              const nextRunningState = !isTimerRunning;
              const myId = user?.id || user?.name;
              const myName = user?.name || 'Thành viên';

              setIsTimerRunning(nextRunningState);
              if (!nextRunningState) {
                if (setPausedByInfo) setPausedByInfo({ id: myId, name: myName });
              } else {
                if (setPausedByInfo) setPausedByInfo(null);
              }

              if (playTripSound) playTripSound(nextRunningState ? 'unpause' : 'pause');

              if (tripMode === 'group' && groupRoom?.code) {
                syncChannelRef.current?.send({
                  type: 'broadcast',
                  event: 'pause_state',
                  payload: { paused: !nextRunningState, userId: myId, userName: myName }
                });

                await supabase
                  .from('rooms')
                  .update({
                    status: nextRunningState ? 'running' : 'paused',
                    paused_by_id: nextRunningState ? null : myId,
                    paused_by_name: nextRunningState ? null : myName
                  })
                  .eq('code', groupRoom.code);
              }
            }}
            className="cursor-pointer w-full sm:w-auto min-w-[220px] bg-[#CECC93] hover:bg-yellow-200 text-[#0D0706] font-black text-xs md:text-sm py-2 px-7 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase flex items-center justify-center gap-2 transition-transform active:translate-y-0.5"
          >
            {isTimerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isTimerRunning ? 'Tạm Dừng' : 'Tiếp Tục'}
          </button>
        )}
      </div>
            {distractedModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-[#FFFDF9] border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-sm w-full p-6 text-center space-y-4 animate-scaleUp">
            <div className="text-4xl">🚨</div>
            <h3 className="font-black text-xl text-[#CA4A6B] uppercase font-zine-display">
              TUÝT CÒI! BẠN VỪA RẼ NGANG!
            </h3>
            <p className="text-xs font-bold text-[#0D0706] leading-relaxed">
              Chuyến xe đã tự động tấp lề tạm dừng khi bạn rời khỏi tab học tập. Quay lại tay lái để tiếp tục hành trình nhé!
            </p>
            <button
              type="button"
              onClick={() => {
                setDistractedModalOpen(false);
                setIsTimerRunning(true);
                if (setPausedByInfo) setPausedByInfo(null);
                if (playTripSound) playTripSound('unpause');
                if (tripMode === 'group' && groupRoom?.code) {
                  syncChannelRef.current?.send({
                    type: 'broadcast',
                    event: 'pause_state',
                    payload: { paused: false }
                  });
                  supabase
                    .from('rooms')
                    .update({
                      status: 'running',
                      paused_by_id: null,
                      paused_by_name: null
                    })
                    .eq('code', groupRoom.code)
                    .then();
                }
                try {
                  if (strictFocusMode && !document.fullscreenElement) {
                    document.documentElement.requestFullscreen().catch(() => {});
                  }
                } catch (e) {}
              }}
              className="cursor-pointer w-full bg-[#70973F] hover:bg-[#5f8234] text-white font-black text-xs py-3 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase"
            >
              ▶ QUAY LẠI HỌC TIẾP
            </button>
          </div>
        </div>
      )}
      <canvas ref={pipCanvasRef} width={640} height={360} className="hidden" />
      <video ref={pipVideoRef} muted playsInline className="hidden" />
    </div>
  );
}

// ==========================================
// SUB-COMPONENT: VEHICLE SVG ICON
// ==========================================
function VehicleSvgIcon({ typeId, skinId = '', color = '#CA4A6B', size = 36 }) {
  const id = (skinId || '').toLowerCase();

    // Skin Noel 1: Tuần Lộc Rudolph Mũi Đỏ chở quà
  if (id.includes('reindeer')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        {/* Túi quà đỏ sau lưng */}
        <path d="M12 30C10 23 18 19 23 24L25 32H13L12 30Z" fill="#DC2626" stroke="#0D0706" strokeWidth="3" />
        {/* Thân & chân tuần lộc */}
        <path d="M17 31H39L43 20H49L47 32L49 48H44L42 38H24L21 48H16L19 37L17 31Z" fill="#B45309" stroke="#0D0706" strokeWidth="3" strokeLinejoin="round" />
        {/* Khăn choàng cổ xanh lá Noel */}
        <path d="M38 26L46 28L44 33L37 31Z" fill="#15803D" stroke="#0D0706" strokeWidth="2.2" />
        {/* Sừng tuần lộc vàng */}
        <path d="M43 19L40 10M40 14L36 12M46 19L49 10M48 14L52 12" stroke="#FBBF24" strokeWidth="2.8" strokeLinecap="round" />
        {/* Đầu & Mũi đỏ phát sáng */}
        <ellipse cx="47" cy="21" rx="7" ry="5.5" fill="#D97706" stroke="#0D0706" strokeWidth="3" />
        <circle cx="46" cy="20" r="1.6" fill="#0D0706" />
        <circle cx="54" cy="21" r="3.5" fill="#EF4444" stroke="#0D0706" strokeWidth="2.2" />
      </svg>
    );
  }

  // Skin Noel 2: Xe Trượt Tuyết Ông Già Noel chất đầy quà
  if (id.includes('sleigh')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        {/* Hộp quà chất đầy trên xe */}
        <rect x="15" y="18" width="11" height="11" rx="1.5" fill="#16A34A" stroke="#0D0706" strokeWidth="2.5" />
        <line x1="20.5" y1="18" x2="20.5" y2="29" stroke="#FACC15" strokeWidth="2.2" />
        <rect x="27" y="21" width="10" height="9" rx="1.5" fill="#2563EB" stroke="#0D0706" strokeWidth="2.5" />
        <line x1="32" y1="21" x2="32" y2="30" stroke="#FFFFFF" strokeWidth="2" />
        {/* Thân xe trượt tuyết đỏ viền vàng */}
        <path d="M9 27C9 23 14 23 15 28H42C45 24 52 24 53 30C53 35 47 38 40 38H15C11 38 9 33 9 27Z" fill="#DC2626" stroke="#0D0706" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M12 31H49" stroke="#FACC15" strokeWidth="2.4" strokeLinecap="round" />
        {/* Thanh trượt tuyết cong màu vàng kim */}
        <path d="M7 45H48C53 45 57 41 56 37" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        <line x1="18" y1="38" x2="16" y2="45" stroke="#0D0706" strokeWidth="3" />
        <line x1="40" y1="38" x2="42" y2="45" stroke="#0D0706" strokeWidth="3" />
      </svg>
    );
  }

  // 1. Dòng xe tay ga cổ điển (vespa): yếm trước cong và đèn tròn
  if (id.includes('vespa')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        {/* Bánh xe trước & sau */}
        <circle cx="17" cy="46" r="7.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="17" cy="46" r="2.8" fill="#FFFFFF" />
        <circle cx="47" cy="46" r="7.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="47" cy="46" r="2.8" fill="#FFFFFF" />
        {/* Thân bầu cổ điển phía sau & sàn để chân */}
        <path
          d="M11 41C11 33 17 29 25 29H36L41 18H46L44 37C44 41 40 43 35 43H15C12.5 43 11 42 11 41Z"
          fill={color}
          stroke="#0D0706"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Yếm trước cong đặc trưng */}
        <path
          d="M41 18C47 22 50 31 48 41H41L41 18Z"
          fill={color}
          stroke="#0D0706"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Yên xe đôi */}
        <path d="M16 29H29C30.5 29 31 26.5 29 26H17C15 26 14.5 29 16 29Z" fill="#1D3412" stroke="#0D0706" strokeWidth="2.5" />
        {/* Đèn tròn cổ điển trên tay lái */}
        <circle cx="45.5" cy="17" r="4" fill="#CECC93" stroke="#0D0706" strokeWidth="2.8" />
        <circle cx="46.5" cy="17" r="1.5" fill="#FFFFFF" />
      </svg>
    );
  }

  // 2. Dòng phân khối lớn (cyber, ducati): moto thể thao đầu chồm, gầm thấp hầm hố
  if (id.includes('cyber') || id.includes('ducati')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        {/* Bánh bản lớn hầm hố */}
        <circle cx="15" cy="45" r="8.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="15" cy="45" r="3.2" fill="#CECC93" />
        <circle cx="49" cy="45" r="8.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="49" cy="45" r="3.2" fill="#CECC93" />
        {/* Phuộc trước nghiêng góc thể thao */}
        <line x1="40" y1="23" x2="49" y2="45" stroke="#0D0706" strokeWidth="3.8" strokeLinecap="round" />
        {/* Khung gầm thấp & quây gió khí động học đầu chồm */}
        <path
          d="M11 31L22 28L30 22L44 21L53 29L43 37H23L15 45L11 31Z"
          fill={color}
          stroke="#0D0706"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Kính chắn gió chồm về trước */}
        <path d="M38 21L45 16L49 23L42 23Z" fill="#CECC93" stroke="#0D0706" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Hốc gió & khe đèn LED sắc lẹm */}
        <path d="M27 32H39" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  // 3. Dòng siêu xe (ferrari, porsche, f1): khí động học gầm thấp kèm cánh gió thể thao ở đuôi xe
  if (id.includes('ferrari') || id.includes('porsche') || id.includes('f1')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        {/* Cánh gió thể thao (Rear Spoiler) nổi bật ở đuôi xe */}
        <path d="M9 28V22M6 22H15" stroke="#0D0706" strokeWidth="3.2" strokeLinecap="round" />
        {/* Thân siêu xe khí động học gầm siêu thấp */}
        <path
          d="M7 36L14 28L25 22H40L51 30L58 35V41H6L7 36Z"
          fill={color}
          stroke="#0D0706"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Khoang lái kính vuốt dốc */}
        <path d="M23 29L27 24H39L45 29H23Z" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Khe hút gió hông xe */}
        <path d="M18 35H31" stroke="#CECC93" strokeWidth="2.5" strokeLinecap="round" />
        {/* Bánh xe thể thao */}
        <circle cx="18" cy="42" r="6.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="18" cy="42" r="2.3" fill="#CECC93" />
        <circle cx="47" cy="42" r="6.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="47" cy="42" r="2.3" fill="#CECC93" />
      </svg>
    );
  }

  // 4. Dòng SUV địa hình (gwagon, offroad, suv_jungle): dáng hộp vuông vức hầm hố có bánh dự phòng gắn ở đuôi xe
  if (id.includes('gwagon') || id.includes('offroad') || id.includes('suv_jungle')) {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        {/* Bánh dự phòng gắn thẳng đứng ở đuôi xe */}
        <rect x="4" y="24" width="6" height="14" rx="2.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3" />
        {/* Thân xe hộp vuông vức hầm hố */}
        <path
          d="M10 41V21H43L48 29H56V41H10Z"
          fill={color}
          stroke="#0D0706"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* 2 ô cửa kính vuông vức */}
        <rect x="14" y="24" width="11" height="8" rx="1" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2.5" />
        <rect x="28" y="24" width="12" height="8" rx="1" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2.5" />
        {/* Giá nóc địa hình */}
        <line x1="13" y1="18" x2="41" y2="18" stroke="#0D0706" strokeWidth="2.8" strokeLinecap="round" />
        {/* Bánh địa hình gầm cao */}
        <circle cx="19" cy="43" r="7.2" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="19" cy="43" r="2.6" fill="#CECC93" />
        <circle cx="46" cy="43" r="7.2" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="46" cy="43" r="2.6" fill="#CECC93" />
      </svg>
    );
  }

  if (typeId === 'motorbike') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <circle cx="16" cy="46" r="8" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="16" cy="46" r="3" fill="#FFFFFF" />
        <circle cx="48" cy="46" r="8" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="48" cy="46" r="3" fill="#FFFFFF" />
        <path d="M16 46L26 32H38L48 46M35 20L41 32L46 18" stroke="#0D0706" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M20 32Q30 22 40 32Z" fill={color} stroke="#0D0706" strokeWidth="3" />
      </svg>
    );
  }
  if (typeId === 'car7') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <path d="M8 42L12 24H48L56 34V42H8Z" fill={color} stroke="#0D0706" strokeWidth="3.5" strokeLinejoin="round" />
        <rect x="16" y="27" width="11" height="8" rx="1.5" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2.5" />
        <rect x="30" y="27" width="14" height="8" rx="1.5" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2.5" />
        <circle cx="18" cy="44" r="7" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="18" cy="44" r="2.5" fill="#CECC93" />
        <circle cx="46" cy="44" r="7" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="46" cy="44" r="2.5" fill="#CECC93" />
      </svg>
    );
  }
  if (typeId === 'car16') {
    // 1. Dòng xe 2 tầng (doubledecker, bus2tang): xe buýt 2 tầng cao ráo, 2 hàng cửa sổ & mui trần thoáng đãng
    if (id.includes('doubledecker') || id.includes('bus2tang')) {
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          {/* Lan can mui trần tầng trên */}
          <path d="M9 17H53" stroke="#0D0706" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="16" y1="14" x2="16" y2="17" stroke="#0D0706" strokeWidth="2.2" />
          <line x1="31" y1="14" x2="31" y2="17" stroke="#0D0706" strokeWidth="2.2" />
          <line x1="46" y1="14" x2="46" y2="17" stroke="#0D0706" strokeWidth="2.2" />
          {/* Thân xe 2 tầng cao ráo */}
          <rect x="7" y="17" width="50" height="27" rx="4" fill={color} stroke="#0D0706" strokeWidth="3.5" />
          {/* Hàng cửa sổ tầng 2 */}
          <rect x="11" y="20" width="9" height="6" rx="1" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2" />
          <rect x="23" y="20" width="9" height="6" rx="1" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2" />
          <rect x="35" y="20" width="9" height="6" rx="1" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2" />
          <rect x="47" y="20" width="6" height="6" rx="1" fill="#CECC93" stroke="#0D0706" strokeWidth="2" />
          {/* Đường phân tầng */}
          <line x1="7" y1="29" x2="57" y2="29" stroke="#0D0706" strokeWidth="2" />
          {/* Hàng cửa sổ tầng 1 */}
          <rect x="11" y="32" width="9" height="6" rx="1" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2" />
          <rect x="23" y="32" width="9" height="6" rx="1" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2" />
          <rect x="35" y="32" width="9" height="6" rx="1" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2" />
          <rect x="47" y="32" width="6" height="8" rx="1" fill="#CECC93" stroke="#0D0706" strokeWidth="2" />
          {/* Bánh xe */}
          <circle cx="17" cy="46" r="6" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
          <circle cx="17" cy="46" r="2" fill="#CECC93" />
          <circle cx="47" cy="46" r="6" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
          <circle cx="47" cy="46" r="2" fill="#CECC93" />
        </svg>
      );
    }

    // 2. Dòng tương lai / cao tốc (hyper, shinkansen): khí động học mũi vát nhọn & dải kính liền mạch
    if (id.includes('hyper') || id.includes('shinkansen')) {
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          {/* Thân khí động học mũi vát nhọn sắc sảo */}
          <path
            d="M6 26C6 22 10 20 15 20H41C47 20 55 28 59 37C60 39 58 42 54 42H8C6.8 42 6 41 6 39V26Z"
            fill={color}
            stroke="#0D0706"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Dải kính liền mạch chạy dọc thân tới mũi nhọn */}
          <path
            d="M11 25H42L52 33H11V25Z"
            fill="#FFFFFF"
            stroke="#0D0706"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Đường gân tốc độ phát sáng */}
          <line x1="10" y1="36" x2="46" y2="36" stroke="#CECC93" strokeWidth="2.5" strokeLinecap="round" />
          {/* Bánh xe */}
          <circle cx="18" cy="44" r="6" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
          <circle cx="18" cy="44" r="2.2" fill="#CECC93" />
          <circle cx="46" cy="44" r="6" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
          <circle cx="46" cy="44" r="2.2" fill="#CECC93" />
        </svg>
      );
    }

    // 3. Dòng hạng sang (limo, sprinter, solati): Limousine VIP thân dài, cửa kính đen & mào đèn trên nóc
    if (id.includes('limo') || id.includes('sprinter') || id.includes('solati')) {
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
          {/* Mào đèn VIP trên nóc xe */}
          <path
            d="M24 19L26 15H38L40 19H24Z"
            fill="#CECC93"
            stroke="#0D0706"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          {/* Thân Limousine VIP dài sang trọng */}
          <path
            d="M5 24C5 21 7 19 10 19H49L57 29L59 36V42H5V24Z"
            fill={color}
            stroke="#0D0706"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Dải cửa kính đen VIP liền khối */}
          <rect x="10" y="23" width="33" height="9" rx="1.5" fill="#1D3412" stroke="#0D0706" strokeWidth="2.2" />
          {/* Vạch phản chiếu trên kính đen & kính lái */}
          <line x1="15" y1="25" x2="19" y2="30" stroke="#CECC93" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="29" y1="25" x2="33" y2="30" stroke="#CECC93" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M46 23H50L54 31H46V23Z" fill="#CECC93" stroke="#0D0706" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Đường chỉ viền mạ vàng hông xe */}
          <line x1="9" y1="36" x2="54" y2="36" stroke="#CECC93" strokeWidth="2.2" strokeLinecap="round" />
          {/* Bánh xe */}
          <circle cx="16" cy="44" r="6.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
          <circle cx="16" cy="44" r="2.4" fill="#CECC93" />
          <circle cx="48" cy="44" r="6.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
          <circle cx="48" cy="44" r="2.4" fill="#CECC93" />
        </svg>
      );
    }

    // Mặc định Transit 16 chỗ
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
        <rect x="6" y="20" width="52" height="23" rx="5" fill={color} stroke="#0D0706" strokeWidth="3.5" />
        <rect x="11" y="24" width="9" height="8" rx="1" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2" />
        <rect x="23" y="24" width="9" height="8" rx="1" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2" />
        <rect x="35" y="24" width="9" height="8" rx="1" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2" />
        <rect x="47" y="24" width="7" height="10" rx="1" fill="#CECC93" stroke="#0D0706" strokeWidth="2" />
        <circle cx="17" cy="45" r="6.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
        <circle cx="47" cy="45" r="6.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
      </svg>
    );
  }
  // Default: car4
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <path d="M12 36L18 24H44L52 36L56 42H8L12 36Z" fill={color} stroke="#0D0706" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M20 34L23 27H41L45 34H20Z" fill="#FFFFFF" stroke="#0D0706" strokeWidth="2.5" />
      <circle cx="19" cy="44" r="6.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
      <circle cx="19" cy="44" r="2.2" fill="#CECC93" />
      <circle cx="45" cy="44" r="6.5" fill="#1D3412" stroke="#0D0706" strokeWidth="3.5" />
      <circle cx="45" cy="44" r="2.2" fill="#CECC93" />
    </svg>
  );
}

// ==========================================
// SUB-COMPONENT: SHOP TAB (3 CATEGORIES + 2-COL HEADER)
// ==========================================
function ShopTab({
  user,
  ownedItems,
  onRedeemItem,
  onActivatePremiumDirect,
  onOpenTopUpModal,
  currentPremiumPrice = 49000,
  remainingPromoSlots = 0
}) {
  const [shopCategory, setShopCategory] = useState('skins'); // 'skins' | 'themes' | 'sceneries'
  const [previewItem, setPreviewItem] = useState(null); // { category: 'skin' | 'theme' | 'scenery', data: object }
  const [shopPremiumPromptItem, setShopPremiumPromptItem] = useState(null); // item clicked when !user.isPremium

  const handleOpenShopPremiumPrompt = (item) => {
    if (!user.isPremium) {
      setShopPremiumPromptItem(item);
    } else {
      onActivatePremiumDirect();
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 2-COLUMN PARALLEL HEADER: COIN ZONE & PREMIUM ZONE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        {/* Left Column: Coin Zone */}
        <div className="bg-[#CECC93] border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] rounded-2xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <span className="inline-block bg-white text-[#0D0706] text-[10px] font-black px-3 py-1 rounded-lg border-2 border-[#0D0706] uppercase">
              CỬA HÀNG ĐỔI THƯỞNG & PREMIUM
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-[32px] font-black text-[#1D3412] uppercase font-zine-display leading-[1.1]">
              KHO SKIN PHƯƠNG TIỆN &amp; GIAO DIỆN
              <br />
              <span className="whitespace-nowrap">BẢN ĐỒ</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t-2 border-dashed border-[#0D0706]">
            <div className="bg-white px-4 py-2.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] flex items-center gap-2">
              <span className="text-xs font-extrabold text-gray-600 uppercase">Số dư:</span>
              <span className="font-black text-base text-amber-700">
                🪙 {user.isLoggedIn ? user.coins : 0} Xu
              </span>
            </div>

            <button
              type="button"
              onClick={onOpenTopUpModal}
              className="cursor-pointer bg-[#CA4A6B] hover:bg-[#b03c5a] text-white font-black text-xs px-4 py-3 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase transition-transform active:translate-y-0.5"
            >
              + NẠP TIỀN ĐỔI XU
            </button>
          </div>
        </div>

        {/* Right Column: Bright Pastel Pink Premium Card */}
        <div className="bg-[#FFCCD5] border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] rounded-2xl p-6 flex flex-col justify-between gap-4">
          <div>
            <span className="inline-block bg-[#CECC93] text-[#0D0706] text-xs font-black px-3.5 py-1.5 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase">
              👑 GÓI PREMIUM 49.000Đ/NĂM
            </span>
          </div>

          <div className="bg-[#FFFFFF] border-2 border-[#0D0706] rounded-xl p-4 space-y-2 text-xs md:text-sm font-extrabold text-[#0D0706]">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#70973F] shrink-0 mt-0.5" />
              <span>Mở khóa toàn bộ phương tiện và skin xe đặc biệt.</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#70973F] shrink-0 mt-0.5" />
              <span>Mở khóa giao diện bản đồ và cảnh quan theo chủ đề.</span>
            </div>
          </div>

          {user.isPremium ? (
            <div className="w-full bg-[#70973F] text-white font-black text-xs md:text-sm py-3.5 rounded-xl border-2 border-[#0D0706] text-center uppercase">
              ✓ TÀI KHOẢN CỦA BẠN ĐÃ KÍCH HOẠT PREMIUM
            </div>
          ) : (
            <button
              type="button"
              onClick={onActivatePremiumDirect}
              className="cursor-pointer w-full bg-[#FFD166] hover:bg-[#FF758F] text-[#0D0706] font-black text-xs md:text-sm py-3.5 rounded-xl border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] uppercase tracking-wide transform hover:-translate-y-0.5 transition-all"
            >
              {remainingPromoSlots > 0 ? (
                <span>
                  👑 🔥 ƯU ĐÃI: {currentPremiumPrice.toLocaleString('vi-VN')}Đ{' '}
                  <s className="opacity-70 text-[10px]">49.000Đ</s> (CÒN {remainingPromoSlots}/20 SUẤT)
                </span>
              ) : (
                <span>👑 KÍCH HOẠT PREMIUM (49.000Đ/NĂM)</span>
              )}

            </button>
          )}
        </div>
      </div>

      {/* 3 SHOP CATEGORY TABS */}
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => setShopCategory('skins')}
          className={`cursor-pointer px-5 py-2.5 rounded-xl font-black text-xs uppercase border-2 border-[#0D0706] transition-all ${
            shopCategory === 'skins'
              ? 'bg-[#CA4A6B] text-white shadow-[3px_3px_0px_#0D0706]'
              : 'bg-white text-[#0D0706] hover:bg-[#CECC93]/40'
          }`}
        >
          1. Skin phương tiện ({VEHICLE_SKINS_DATA.length})
        </button>
        <button
          type="button"
          onClick={() => setShopCategory('themes')}
          className={`cursor-pointer px-5 py-2.5 rounded-xl font-black text-xs uppercase border-2 border-[#0D0706] transition-all ${
            shopCategory === 'themes'
              ? 'bg-[#CA4A6B] text-white shadow-[3px_3px_0px_#0D0706]'
              : 'bg-white text-[#0D0706] hover:bg-[#CECC93]/40'
          }`}
        >
          2. Giao diện bản đồ ({MAP_THEMES.length})
        </button>
        <button
          type="button"
          onClick={() => setShopCategory('sceneries')}
          className={`cursor-pointer px-5 py-2.5 rounded-xl font-black text-xs uppercase border-2 border-[#0D0706] transition-all ${
            shopCategory === 'sceneries'
              ? 'bg-[#CA4A6B] text-white shadow-[3px_3px_0px_#0D0706]'
              : 'bg-white text-[#0D0706] hover:bg-[#CECC93]/40'
          }`}
        >
          3. Cảnh quan học tập ({STUDY_SCENERIES.length})
        </button>
      </div>

      {/* CATEGORY 1: VEHICLE SKINS */}
      {shopCategory === 'skins' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {VEHICLE_SKINS_DATA.map(skin => {
            const isOwned = ownedItems.includes(skin.id) || skin.accessType === 'free' || (skin.accessType === 'premium' || user.isPremium);
            const isPremiumOnly = skin.accessType === 'premium';

            return (
              <div
                key={skin.id}
                className="bg-white border-3 border-[#0D0706] shadow-[5px_5px_0px_#0D0706] rounded-2xl p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase bg-[#CECC93]/60 px-2 py-0.5 rounded border border-[#0D0706]">
                      {skin.typeName}
                    </span>
                    {isPremiumOnly ? (
                      <span className="text-[10px] font-black uppercase bg-[#FFCCD5] px-2 py-0.5 rounded border border-[#0D0706]">
                        👑 PREMIUM
                      </span>
                    ) : skin.accessType === 'free' ? (
                      <span className="text-[10px] font-black uppercase bg-[#70973F]/20 px-2 py-0.5 rounded border border-[#0D0706]">
                        MẶC ĐỊNH
                      </span>
                    ) : (
                      <span className="text-[10px] font-black uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded border border-[#0D0706]">
                        🪙 {skin.price} XU
                      </span>
                    )}
                  </div>

                  <div
                    className="h-24 rounded-xl border-2 border-[#0D0706] flex items-center justify-center"
                    style={{ backgroundColor: skin.bgColor }}
                  >
                    <VehicleSvgIcon typeId={skin.typeId} skinId={skin.id} color={skin.color} size={52} />
                  </div>

                  <div>
                    {skin.isNoelLimited && (
                      <span className="inline-block bg-[#DC2626] text-white text-[9px] font-black px-2 py-0.5 rounded border border-[#0D0706] uppercase mb-1">
                        🎄 LIMITED NOEL
                      </span>
                    )}

                    <h3 className="font-black text-sm text-[#1D3412]">{skin.name}</h3>
                    <p className="text-xs text-gray-600 font-semibold mt-1">{skin.desc}</p>
                  </div>
                </div>

                <div className="flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewItem({ category: 'skin', data: skin })}
                    className="cursor-pointer bg-[#CECC93]/55 hover:bg-[#CECC93] text-[#0D0706] font-black text-[11px] px-2.5 py-2.5 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase shrink-0 flex items-center justify-center gap-1"
                    title="Xem trước trực quan"
                  >
                    <span>👁️</span>
                    <span>Xem trước</span>
                  </button>

                  {isOwned ? (
                    <div className="flex-1 bg-gray-100 text-[#1D3412] font-black text-[11px] py-2.5 px-2 rounded-xl border-2 border-[#0D0706] flex items-center justify-center text-center uppercase">
                      ✓ ĐÃ SỞ HỮU
                    </div>
                  ) : isPremiumOnly ? (
                    <button
                      type="button"
                      onClick={() => handleOpenShopPremiumPrompt(skin)}
                      className="cursor-pointer flex-1 bg-[#FFD166] hover:bg-[#FF758F] text-[#0D0706] font-black text-[11px] py-2.5 px-2 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase"
                    >
                      👑 PREMIUM
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRedeemItem(skin)}
                      className="cursor-pointer flex-1 bg-[#70973F] hover:bg-[#5f8234] text-white font-black text-[11px] py-2.5 px-2 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase"
                    >
                      ĐỔI ({skin.price} XU)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CATEGORY 2: MAP THEMES */}
      {shopCategory === 'themes' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {MAP_THEMES.map(theme => {
            const isOwned = ownedItems.includes(theme.id) || theme.accessType === 'free' || (theme.accessType === 'premium' || user.isPremium);
            const isPremiumOnly = theme.accessType === 'premium';

            return (
              <div
                key={theme.id}
                className="bg-white border-3 border-[#0D0706] shadow-[5px_5px_0px_#0D0706] rounded-2xl p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div
                    className="h-24 rounded-xl border-2 border-[#0D0706] p-3 flex items-center justify-between"
                    style={{ backgroundColor: theme.bgColor }}
                  >
                    <div
                      className="w-24 h-3 rounded-full border border-[#0D0706]"
                      style={{ backgroundColor: theme.progressColor }}
                    />
                    {isPremiumOnly ? (
                      <span className="text-[10px] font-black uppercase bg-[#FFCCD5] text-[#0D0706] px-2 py-0.5 rounded border border-[#0D0706]">
                        👑 PREMIUM
                      </span>
                    ) : theme.accessType === 'free' ? (
                      <span className="text-[10px] font-black uppercase bg-white text-[#0D0706] px-2 py-0.5 rounded border border-[#0D0706]">
                        MẶC ĐỊNH
                      </span>
                    ) : (
                      <span className="text-[10px] font-black uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded border border-[#0D0706]">
                        🪙 {theme.price} XU
                      </span>
                    )}
                  </div>

                  <div>
                    {theme.isNoelLimited && (
                      <span className="inline-block bg-[#DC2626] text-white text-[9px] font-black px-2 py-0.5 rounded border border-[#0D0706] uppercase mb-1">
                        🎄 LIMITED NOEL
                      </span>
                    )}

                    <h3 className="font-black text-sm text-[#1D3412]">{theme.title}</h3>
                    <p className="text-xs text-gray-600 font-semibold mt-1">{theme.desc}</p>
                  </div>
                </div>

                <div className="flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewItem({ category: 'theme', data: theme })}
                    className="cursor-pointer bg-[#CECC93]/55 hover:bg-[#CECC93] text-[#0D0706] font-black text-xs px-3 py-2.5 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase shrink-0 flex items-center justify-center gap-1"
                    title="Xem trước trực quan"
                  >
                    <span>👁️</span>
                    <span>Xem trước</span>
                  </button>

                  {isOwned ? (
                    <div className="flex-1 bg-gray-100 text-[#1D3412] font-black text-xs py-2.5 px-3 rounded-xl border-2 border-[#0D0706] flex items-center justify-center text-center uppercase">
                      ✓ ĐÃ SỞ HỮU
                    </div>
                  ) : isPremiumOnly ? (
                    <button
                      type="button"
                      onClick={() => handleOpenShopPremiumPrompt(theme)}
                      className="cursor-pointer flex-1 bg-[#FFD166] hover:bg-[#FF758F] text-[#0D0706] font-black text-xs py-2.5 px-3 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase"
                    >
                      👑 MỞ KHÓA PREMIUM
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRedeemItem(theme)}
                      className="cursor-pointer flex-1 bg-[#70973F] hover:bg-[#5f8234] text-white font-black text-xs py-2.5 px-3 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase"
                    >
                      ĐỔI NGAY ({theme.price} XU)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CATEGORY 3: STUDY SCENERIES */}
      {shopCategory === 'sceneries' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {STUDY_SCENERIES.map(sc => {
            const isOwned = ownedItems.includes(sc.id) || sc.accessType === 'free' || (sc.accessType === 'premium' || user.isPremium);
            const isPremiumOnly = sc.accessType === 'premium';

            return (
              <div
                key={sc.id}
                className="bg-white border-3 border-[#0D0706] shadow-[5px_5px_0px_#0D0706] rounded-2xl p-4 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div
                    className={`h-24 rounded-xl border-2 border-[#0D0706] p-3 flex items-center justify-between ${sc.isLight ? 'text-[#0D0706]' : 'text-white'}`}
                    style={sc.containerStyle}
                  >
                    <span className="text-3xl">{sc.icon}</span>
                    {isPremiumOnly ? (
                      <span className="text-[10px] font-black uppercase bg-[#FFCCD5] text-[#0D0706] px-2 py-0.5 rounded border border-[#0D0706]">
                        👑 PREMIUM
                      </span>
                    ) : sc.accessType === 'free' ? (
                      <span className="text-[10px] font-black uppercase bg-white text-[#0D0706] px-2 py-0.5 rounded border border-[#0D0706]">
                        MẶC ĐỊNH
                      </span>
                    ) : (
                      <span className="text-[10px] font-black uppercase bg-amber-100 text-amber-800 px-2 py-0.5 rounded border border-[#0D0706]">
                        🪙 {sc.price} XU
                      </span>
                    )}
                  </div>

                  <div>
                    {sc.isNoelLimited && (
                      <span className="inline-block bg-[#DC2626] text-white text-[9px] font-black px-2 py-0.5 rounded border border-[#0D0706] uppercase mb-1">
                        🎄 LIMITED NOEL
                      </span>
                    )}

                    <h3 className="font-black text-sm text-[#1D3412]">{sc.title}</h3>
                    <p className="text-xs text-gray-600 font-semibold mt-1">{sc.desc}</p>
                  </div>
                </div>

                <div className="flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewItem({ category: 'scenery', data: sc })}
                    className="cursor-pointer bg-[#CECC93]/55 hover:bg-[#CECC93] text-[#0D0706] font-black text-xs px-3 py-2.5 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase shrink-0 flex items-center justify-center gap-1"
                    title="Xem trước trực quan"
                  >
                    <span>👁️</span>
                    <span>Xem trước</span>
                  </button>

                  {isOwned ? (
                    <div className="flex-1 bg-gray-100 text-[#1D3412] font-black text-xs py-2.5 px-3 rounded-xl border-2 border-[#0D0706] flex items-center justify-center text-center uppercase">
                      ✓ ĐÃ SỞ HỮU
                    </div>
                  ) : isPremiumOnly ? (
                    <button
                      type="button"
                      onClick={() => handleOpenShopPremiumPrompt(sc)}
                      className="cursor-pointer flex-1 bg-[#FFD166] hover:bg-[#FF758F] text-[#0D0706] font-black text-xs py-2.5 px-3 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase"
                    >
                      👑 MỞ KHÓA PREMIUM
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRedeemItem(sc)}
                      className="cursor-pointer flex-1 bg-[#70973F] hover:bg-[#5f8234] text-white font-black text-xs py-2.5 px-3 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase"
                    >
                      ĐỔI NGAY ({sc.price} XU)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SHOP PREMIUM UPGRADE PROMPT MODAL */}
      {shopPremiumPromptItem && (
        <div
          onClick={() => setShopPremiumPromptItem(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF9] border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-md w-full p-6 space-y-5 animate-scaleUp"
          >
            <div className="flex items-center justify-between gap-3 border-b-2 border-[#0D0706] pb-3">
              <h3 className="font-black text-lg text-[#1D3412] uppercase flex items-center gap-2 font-['Chakra_Petch',sans-serif]">
                <Crown className="w-5 h-5 text-[#CA4A6B] fill-current" /> ĐẶC QUYỀN GÓI VIP PREMIUM
              </h3>
              <button
                type="button"
                onClick={() => setShopPremiumPromptItem(null)}
                className="cursor-pointer p-1.5 rounded-lg border-2 border-[#0D0706] bg-white hover:bg-[#FCE7F3]"
                aria-label="Đóng"
              >
                <X className="w-4 h-4 text-[#0D0706]" />
              </button>
            </div>

            <div className="space-y-3">
              <p className="text-xs md:text-sm font-extrabold text-[#1D3412] leading-relaxed">
                Vật phẩm <span className="text-[#CA4A6B]">"{shopPremiumPromptItem.name || shopPremiumPromptItem.title}"</span> thuộc bộ sưu tập độc quyền của gói <span className="underline">Premium (49.000đ/năm)</span>!
              </p>

              <div className="bg-[#FFCCD5]/45 border-2 border-[#0D0706] rounded-xl p-3.5 space-y-2 text-xs font-extrabold text-[#0D0706]">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#70973F] shrink-0 mt-0.5" />
                  <span>Mở khóa ngay toàn bộ xe 7–16 chỗ &amp; tất cả skin siêu xe VIP.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#70973F] shrink-0 mt-0.5" />
                  <span>Sử dụng không giới hạn mọi giao diện bản đồ &amp; cảnh quan đặc biệt.</span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#70973F] shrink-0 mt-0.5" />
                  <span>Chia sẻ đặc quyền VIP cho cả nhóm khi làm trưởng đoàn.</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShopPremiumPromptItem(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="cursor-pointer w-full bg-[#FFD166] hover:bg-[#FF758F] text-[#0D0706] font-black text-xs md:text-sm py-3.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase tracking-wide flex items-center justify-center gap-2 transition-colors"
            >
              👑 NÂNG CẤP PREMIUM NGAY
            </button>
          </div>
        </div>
      )}

      {/* VISUAL PREVIEW POPUP MODAL */}
      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#FFFDF9] border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-lg w-full p-5 md:p-6 space-y-4 animate-scaleUp"
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b-2 border-[#0D0706] pb-3">
              <div>
                <span className="inline-block bg-[#CECC93] text-[#0D0706] text-[10px] font-black px-2.5 py-0.5 rounded border border-[#0D0706] uppercase">
                  👁️ XEM TRƯỚC TRỰC QUAN
                </span>
                <h3 className="font-black text-lg md:text-xl text-[#1D3412] mt-1">
                  {previewItem.data.name || previewItem.data.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="cursor-pointer p-1.5 rounded-lg border-2 border-[#0D0706] bg-white hover:bg-[#FCE7F3]"
                aria-label="Đóng xem trước"
              >
                <X className="w-4 h-4 text-[#0D0706]" />
              </button>
            </div>

            {/* Visual Preview Stage */}
            {previewItem.category === 'skin' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between bg-white px-3.5 py-2.5 rounded-xl border-2 border-[#0D0706]">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-xl border-2 border-[#0D0706] flex items-center justify-center shrink-0"
                      style={{ backgroundColor: previewItem.data.bgColor }}
                    >
                      <VehicleSvgIcon
                        typeId={previewItem.data.typeId}
                        skinId={previewItem.data.id}
                        color={previewItem.data.color}
                        size={38}
                      />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-gray-500 uppercase">{previewItem.data.typeName}</p>
                      <p className="font-black text-xs text-[#1D3412]">{previewItem.data.shortName}</p>
                    </div>
                  </div>
                  <span className="bg-[#70973F] text-white text-[10px] font-black px-2.5 py-1 rounded-lg border border-[#0D0706] uppercase">
                    Mô phỏng lăn bánh
                  </span>
                </div>

                <WindingRouteSvg
                  pathProgress={0.55}
                  startLoc="Hà Nội"
                  endLoc="Đà Nẵng"
                  skinObj={previewItem.data}
                  mapTheme={MAP_THEMES[0]}
                  breaksCount={1}
                  height={185}
                />
              </div>
            )}

            {previewItem.category === 'theme' && (
              <div className="space-y-2.5">
                <WindingRouteSvg
                  pathProgress={0.62}
                  startLoc="Sài Gòn"
                  endLoc="Đà Lạt"
                  skinObj={VEHICLE_SKINS_DATA[0]}
                  mapTheme={previewItem.data}
                  breaksCount={2}
                  height={210}
                />
                <p className="text-xs font-bold text-gray-700 text-center">
                  Bản đồ mẫu hiển thị cung đường ngoằn ngoèo và màu tiến độ của giao diện này.
                </p>
              </div>
            )}

            {previewItem.category === 'scenery' && (
              <div
                className={`rounded-2xl border-3 border-[#0D0706] p-3 md:p-4 flex flex-col gap-2.5 ${
                  previewItem.data.isLight ? 'text-[#0D0706]' : 'text-white'
                }`}
                style={previewItem.data.containerStyle}
              >
                {/* 1. Thanh trạng thái nhỏ ở trên cùng */}
                <div className="flex items-center justify-between gap-2 border-b-2 border-[#0D0706]/30 pb-2">
                  <span className="bg-[#70973F] text-white text-[10px] font-black px-2.5 py-1 rounded-lg border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase">
                    🚀 ĐANG TẬP TRUNG
                  </span>
                  <span className="bg-[#CA4A6B] text-white text-[10px] font-black px-2.5 py-1 rounded-lg border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase">
                    KẾT THÚC SỚM
                  </span>
                </div>

                {/* 2. Cụm Đồng hồ ở chính giữa phía trên */}
                <div
                  className={`border-2 rounded-2xl px-3 py-1.5 flex flex-col items-center justify-center text-center gap-0.5 ${previewItem.data.cardClass}`}
                >
                  <div
                    className={`text-4xl md:text-5xl font-black font-zine-display tracking-wider leading-none ${previewItem.data.timerTextClass}`}
                  >
                    25:00
                  </div>
                  <p className={`text-[11px] font-extrabold ${previewItem.data.accentTextClass}`}>
                    Hoàn thành 45% • Trạm nghỉ còn lại: 1
                  </p>
                </div>

                {/* 3. Bản đồ hành trình ở giữa */}
                <div className={`p-1.5 rounded-2xl border-2 ${previewItem.data.cardClass}`}>
                  <WindingRouteSvg
                    pathProgress={0.45}
                    startLoc="Hà Nội"
                    endLoc="Đà Nẵng"
                    skinObj={VEHICLE_SKINS_DATA[0]}
                    mapTheme={MAP_THEMES[0]}
                    scenery={previewItem.data}
                    breaksCount={1}
                    height={145}
                  />
                </div>

                {/* 4. Nút Tạm Dừng mẫu căn giữa ở dưới cùng */}
                <div className="flex justify-center pt-0.5">
                  <span className="bg-[#CECC93] text-[#0D0706] font-black text-[11px] py-1.5 px-6 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase inline-flex items-center gap-1.5">
                    <span>⏸</span>
                    <span>TẠM DỪNG</span>
                  </span>
                </div>
              </div>
            )}

            <p className="text-xs font-semibold text-gray-600">{previewItem.data.desc}</p>

            {/* Close Preview Button */}
            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              className="cursor-pointer w-full bg-[#CA4A6B] hover:bg-[#b03c5a] text-white font-black text-xs py-3 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase tracking-wider"
            >
              Đóng xem trước
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// SUB-COMPONENT: GROUP LOBBY SCREEN
// ==========================================
function GroupLobbyScreen({ user, onBack, onCreateRoom, onJoinRoom }) {
  const [roomName, setRoomName] = useState(`Đoàn Học Tập Của ${user.name}`);
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');

  const handleJoinByCode = (e) => {
    e.preventDefault();
    const cleaned = joinCode.trim().toUpperCase();
    if (!cleaned) {
      setJoinError('Vui lòng nhập mã phòng hợp lệ!');
      return;
    }
    setJoinError('');
    onJoinRoom({ code: cleaned });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fadeIn">
      <button
        type="button"
        onClick={onBack}
        className="text-xs font-black text-[#1D3412] flex items-center gap-1 hover:underline uppercase"
      >
        <ChevronLeft className="w-4 h-4" /> Quay lại chọn hình thức
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Create New Group Room */}
        <div className="lg:col-span-6 bg-[#CECC93]/40 border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] rounded-2xl p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            <h2 className="text-3xl font-black text-[#1D3412] uppercase font-zine-display">
              TẠO PHÒNG HỌC NHÓM MỚI
            </h2>

            <div className="space-y-2">
              <label className="text-xs font-black text-[#1D3412] uppercase">Tên Chuyến Đi Nhóm</label>
              <input
                type="text"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                className="w-full bg-white border-2 border-[#0D0706] rounded-xl p-3 text-xs font-bold"
              />
            </div>

            <div className="bg-white/85 border-2 border-[#0D0706] rounded-xl p-4 space-y-1.5 text-xs font-bold text-[#0D0706]">
              <p className="font-black text-[#1D3412] uppercase flex items-center gap-1.5">
                <Crown className="w-4 h-4 text-[#CA4A6B]" /> Quyền Lợi Trưởng Đoàn:
              </p>
              <p className="leading-relaxed text-gray-700">
                Toàn quyền thiết lập lộ trình 34 tỉnh thành, chọn loại phương tiện (2 - 16 chỗ), thời gian học tập và nhận mã phòng riêng tư để mời bạn bè cùng xuất phát.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              onCreateRoom({
                code: `CMTG-${Math.floor(1000 + Math.random() * 9000)}`,
                name: roomName,
                host: user.name,
                hostIsPremium: user.isPremium,
                vehicleTypeId: 'motorbike',
                maxCapacity: 16,
                members: [{ name: user.name, ready: true, isHost: true }]
              });
            }}
            className="cursor-pointer w-full bg-[#70973F] hover:bg-[#5f8234] text-white font-black text-xs py-3.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase"
          >
            Tạo Phòng &amp; Thiết Lập Lộ Trình →
          </button>
        </div>

        {/* Right: Join Existing Rooms */}
        <div className="lg:col-span-6 bg-white border-3 border-[#0D0706] shadow-[6px_6px_0px_#0D0706] rounded-2xl p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <h2 className="text-3xl font-black text-[#1D3412] uppercase font-zine-display">
              THAM GIA PHÒNG CÓ SẴN
            </h2>

            <form onSubmit={handleJoinByCode} className="flex gap-2">
              <input
                type="text"
                placeholder="Nhập mã phòng (VD: CMTG-9912)..."
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value)}
                className="flex-1 bg-[#CECC93]/20 border-2 border-[#0D0706] rounded-xl px-3.5 py-2.5 text-xs font-black uppercase"
              />
              <button
                type="submit"
                className="cursor-pointer bg-[#CA4A6B] text-white font-black text-xs px-4 py-2.5 rounded-xl border-2 border-[#0D0706] shadow-[2px_2px_0px_#0D0706] uppercase"
              >
                VÀO PHÒNG
              </button>
            </form>
            {joinError && <p className="text-[11px] font-bold text-[#CA4A6B]">{joinError}</p>}
          </div>

          <div className="bg-[#CECC93]/30 border-2 border-[#0D0706] rounded-xl p-4 space-y-3">
            <p className="text-xs font-black text-[#1D3412] uppercase flex items-center gap-1.5">
              <Users className="w-4 h-4 text-[#CA4A6B]" /> Hướng Dẫn Tham Gia Chuyến Đi Nhóm:
            </p>
            <div className="space-y-2.5 text-xs font-bold text-[#0D0706]">
              <div className="bg-white p-2.5 rounded-lg border border-[#0D0706] flex items-start gap-2.5">
                <span className="bg-[#CA4A6B] text-white text-[10px] font-black px-2 py-0.5 rounded border border-[#0D0706] shrink-0">
                  Bước 1
                </span>
                <span>Nhận mã phòng gồm 6 ký tự (VD: CMTG-9912) từ trưởng đoàn.</span>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-[#0D0706] flex items-start gap-2.5">
                <span className="bg-[#70973F] text-white text-[10px] font-black px-2 py-0.5 rounded border border-[#0D0706] shrink-0">
                  Bước 2
                </span>
                <span>Nhập chính xác mã vào ô phía trên và bấm "VÀO PHÒNG".</span>
              </div>
              <div className="bg-white p-2.5 rounded-lg border border-[#0D0706] flex items-start gap-2.5">
                <span className="bg-[#1D3412] text-[#CECC93] text-[10px] font-black px-2 py-0.5 rounded border border-[#0D0706] shrink-0">
                  Bước 3
                </span>
                <span>Ngồi vào ghế trống trên xe và chờ trưởng đoàn nổ máy xuất phát.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// SUB-COMPONENT: AUTH MODAL (LOGIN / REGISTER)
// ==========================================
function AuthModal({ initialTab = 'login', onClose, onLoginSuccess }) {
  const [tab, setTab] = useState(initialTab);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onLoginSuccess({
      mode: tab,
      name: name || (tab === 'register' ? 'Sĩ Tử Mới' : 'Học Viên Thời Gian'),
      email: email || 'hocvien@comaythoigian.vn',
      password
    });
  };

    const [isSendingReset, setIsSendingReset] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

  const handleForgotPassword = async () => {
    if (!email || !email.includes('@')) {
      alert('Vui lòng nhập địa chỉ Email của bạn vào ô phía trên trước khi bấm Quên mật khẩu!');
      return;
    }
    setIsSendingReset(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin
    });
    setIsSendingReset(false);
    if (error) {
      alert('Không thể gửi email lúc này: ' + error.message);
    } else {
      alert('📩 Đã gửi link đặt lại mật khẩu vào email ' + email + '! Hãy kiểm tra cả mục Thư rác (Spam) nhé.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="bg-white border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl max-w-md w-full p-6 space-y-5 animate-scaleUp">
        <div className="flex justify-between items-center border-b-2 border-[#0D0706] pb-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setTab('login')}
              className={`cursor-pointer px-4 py-1.5 rounded-lg text-xs font-black uppercase border-2 border-[#0D0706] ${
                tab === 'login' ? 'bg-[#CA4A6B] text-white' : 'bg-[#CECC93]/40 text-[#0D0706]'
              }`}
            >
              Đăng Nhập
            </button>
            <button
              type="button"
              onClick={() => setTab('register')}
              className={`cursor-pointer px-4 py-1.5 rounded-lg text-xs font-black uppercase border-2 border-[#0D0706] ${
                tab === 'register' ? 'bg-[#CA4A6B] text-white' : 'bg-[#CECC93]/40 text-[#0D0706]'
              }`}
            >
              Đăng Ký
            </button>
          </div>
          <button type="button" onClick={onClose}>
            <X className="w-5 h-5 text-[#0D0706]" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'register' && (
            <div className="space-y-1">
              <label className="text-xs font-black text-[#1D3412] uppercase">Tên Hiển Thị Của Bạn</label>
              <input
                type="text"
                required
                placeholder="VD: Minh Anh GenZ"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#CECC93]/20 border-2 border-[#0D0706] rounded-xl p-3 text-xs font-bold"
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-black text-[#1D3412] uppercase">Email</label>
            <input
              type="email"
              required
              placeholder="ban@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#CECC93]/20 border-2 border-[#0D0706] rounded-xl p-3 text-xs font-bold"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-black text-[#1D3412] uppercase">Mật Khẩu</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#CECC93]/20 border-2 border-[#0D0706] rounded-xl p-3 pr-10 text-xs font-bold"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="cursor-pointer absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-[#0D0706]"
                    title={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
          </div>
          {tab === 'login' && (
            <div className="text-right -mt-1">
              <button
                type="button"
                disabled={isSendingReset}
                onClick={handleForgotPassword}
                className="cursor-pointer text-[11px] font-extrabold text-[#CA4A6B] hover:underline disabled:opacity-50"
              >
                {isSendingReset ? 'Đang gửi email...' : 'Quên mật khẩu?'}
              </button>
            </div>
          )}

          <button
            type="submit"
            className="cursor-pointer w-full bg-[#70973F] hover:bg-[#5f8234] text-white font-black text-xs py-3.5 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase tracking-wider"
          >
            {tab === 'login' ? 'ĐĂNG NHẬP NGAY →' : 'TẠO TÀI KHOẢN & BẮT ĐẦU →'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ==========================================
// SUB-COMPONENT: WAITING LOBBY SCREEN (PHÒNG CHỜ XUẤT PHÁT)
// ==========================================
function WaitingLobbyScreen({
  groupRoom,
  setGroupRoom,
  user,
  vehicleType,
  vehicleSkin,
  mapTheme,
  scenery,
  startLoc,
  endLoc,
  studyDurationMins,
  onBack,
  onStartGroupTrip,
  showToast
}) {
  const [copiedType, setCopiedType] = useState(''); // 'code' | 'link' | ''

  const resolvedVehicleType =
    (groupRoom?.vehicleTypeId && VEHICLE_TYPES.find(t => t.id === groupRoom.vehicleTypeId)) || vehicleType;
  const resolvedVehicleSkin =
    (groupRoom?.selectedSkinId && VEHICLE_SKINS_DATA.find(s => s.id === groupRoom.selectedSkinId)) || vehicleSkin;
  const resolvedMapTheme =
    (groupRoom?.mapThemeId && MAP_THEMES.find(m => m.id === groupRoom.mapThemeId)) || mapTheme;
  const resolvedScenery =
    (groupRoom?.sceneryId && STUDY_SCENERIES.find(sc => sc.id === groupRoom.sceneryId)) || scenery;

  const maxSeats = resolvedVehicleType?.maxCapacity || 4;
  const members = groupRoom?.members || [];
  const isHost = members.some(m => m.name === user.name && m.isHost);
  const canStart = members.length >= 2;

  const handleCopy = (type) => {
    const textToCopy =
      type === 'code'
        ? groupRoom.code
        : `${window.location.origin}/?room=${groupRoom.code}`;
    try {
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    } catch (err) {}
    setCopiedType(type);
    showToast(type === 'code' ? `📋 Đã sao chép mã phòng: ${groupRoom.code}` : '🔗 Đã sao chép link mời bạn bè!');
    setTimeout(() => setCopiedType(''), 2000);
  };

  // Nút mô phỏng bạn bè vào phòng để test giao diện (sẽ thay bằng Supabase Realtime sau)
  const handleSimulateFriendJoin = () => {
    if (members.length >= maxSeats) {
      showToast('Xe đã đủ ghế ngồi rồi!');
      return;
    }
    const sampleNames = ['MinhAnh_GenZ', 'HoangNam_Study', 'ThuHa_Chill', 'KhanhVy_2k6', 'TuanAnh_Pro', 'LanNhi_Art'];
    const nextName = sampleNames[(members.length - 1) % sampleNames.length];
    setGroupRoom(prev => ({
      ...prev,
      members: [...prev.members, { name: nextName, ready: true, isHost: false }]
    }));
    showToast(`👋 ${nextName} vừa bước lên xe!`);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer text-xs font-black text-[#1D3412] flex items-center gap-1 hover:underline uppercase"
        >
          <ChevronLeft className="w-4 h-4" /> Quay lại xem vé
        </button>

        <span className="bg-[#1D3412] text-[#CECC93] text-[10px] font-black px-3 py-1 rounded-lg border-2 border-[#0D0706] uppercase">
          TRẠM CHỜ XUẤT PHÁT • {members.length}/{maxSeats} GHẾ
        </span>
      </div>

      {/* Main Lobby Card */}
      <div className="bg-[#FFFDF9] border-3 border-[#0D0706] shadow-[8px_8px_0px_#0D0706] rounded-2xl p-6 md:p-8 space-y-6">
        {/* Top Header: Room Code & Copy Actions */}
        <div className="bg-[#CECC93] border-2 border-[#0D0706] rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center md:text-left">
            <span className="inline-block bg-[#70973F] text-white text-[10px] font-black px-2.5 py-0.5 rounded border border-[#0D0706] uppercase">
              MÃ PHÒNG RIÊNG TƯ
            </span>
            <h2 className="text-4xl md:text-5xl font-black text-[#1D3412] font-zine-display tracking-wider">
              {groupRoom.code}
            </h2>
            <p className="text-xs font-bold text-[#0D0706]">
              📍 {startLoc} ➔ {endLoc} • ⏱️ {studyDurationMins} Phút tập trung
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => handleCopy('code')}
              className="cursor-pointer bg-white hover:bg-[#FCE7F3] text-[#0D0706] font-black text-xs px-4 py-3 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase flex items-center gap-1.5"
            >
              {copiedType === 'code' ? <Check className="w-4 h-4 text-[#70973F]" /> : <Copy className="w-4 h-4" />}
              {copiedType === 'code' ? 'ĐÃ COPY MÃ' : 'COPY MÃ PHÒNG'}
            </button>

            <button
              type="button"
              onClick={() => handleCopy('link')}
              className="cursor-pointer bg-[#CA4A6B] hover:bg-[#b03c5a] text-white font-black text-xs px-4 py-3 rounded-xl border-2 border-[#0D0706] shadow-[3px_3px_0px_#0D0706] uppercase flex items-center gap-1.5"
            >
              {copiedType === 'link' ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
              {copiedType === 'link' ? 'ĐÃ COPY LINK' : 'COPY LINK MỜI'}
            </button>
          </div>
        </div>

        {/* Vehicle Info Strip */}
        <div className="bg-white border-2 border-[#0D0706] rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl border-2 border-[#0D0706] flex items-center justify-center"
              style={{ backgroundColor: resolvedVehicleSkin?.bgColor || '#FCE7F3' }}
            >
              <VehicleSvgIcon typeId={resolvedVehicleSkin?.typeId} skinId={resolvedVehicleSkin?.id} color={resolvedVehicleSkin?.color} size={34} />
            </div>
            <div>
              <p className="text-[10px] font-black text-gray-500 uppercase flex items-center gap-1.5">
                <span>Phương tiện &amp; không gian cả nhóm</span>
                {(resolvedVehicleType?.requiresPremium ||
                  resolvedVehicleSkin?.accessType === 'premium' ||
                  resolvedMapTheme?.accessType === 'premium' ||
                  resolvedScenery?.accessType === 'premium') && (
                  <span className="bg-[#FFCCD5] text-[#0D0706] text-[9px] font-black px-2 py-0.5 rounded border border-[#0D0706]">
                    👑 CHIA SẺ VIP
                  </span>
                )}
              </p>
              <p className="font-black text-sm text-[#1D3412]">
                {resolvedVehicleType?.name} • <span className="text-[#CA4A6B]">{resolvedVehicleSkin?.shortName}</span>
              </p>
              <p className="text-[11px] font-bold text-gray-600 mt-0.5">
                🗺️ {resolvedMapTheme?.title} • {resolvedScenery?.icon} {resolvedScenery?.title}
              </p>
            </div>
          </div>
        </div>

        {/* Seat Grid (Sơ đồ ghế ngồi trên xe) */}
        <div className="space-y-3">
          <p className="text-xs font-black text-[#1D3412] uppercase flex items-center gap-1.5">
            <Users className="w-4 h-4 text-[#CA4A6B]" /> Sơ Đồ Ghế Ngồi Trên Xe ({members.length}/{maxSeats} chỗ)
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {Array.from({ length: maxSeats }).map((_, seatIdx) => {
              const occupant = members[seatIdx];
              const isDriverSeat = seatIdx === 0;

              return (
                <div
                  key={seatIdx}
                  className={`p-3.5 rounded-xl border-2 flex items-center gap-3 transition-all ${
                    occupant
                      ? 'bg-white border-[#0D0706] shadow-[3px_3px_0px_#0D0706]'
                      : 'bg-gray-100/80 border-dashed border-gray-400 text-gray-500'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-lg border-2 flex items-center justify-center font-black text-xs shrink-0 ${
                      occupant
                        ? isDriverSeat
                          ? 'bg-[#CA4A6B] text-white border-[#0D0706]'
                          : 'bg-[#70973F] text-white border-[#0D0706]'
                        : 'bg-white border-gray-300 text-gray-400'
                    }`}
                  >
                    {occupant ? (isDriverSeat ? '👑' : `G${seatIdx + 1}`) : `+${seatIdx + 1}`}
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-black uppercase text-gray-500">
                      {isDriverSeat ? 'Ghế Lái (Trưởng đoàn)' : `Ghế Hành Khách #${seatIdx + 1}`}
                    </p>
                    {occupant ? (
                      <p className="font-black text-xs text-[#1D3412] truncate">{occupant.name}</p>
                    ) : (
                      <p className="font-bold text-xs text-gray-400 italic">Đang chờ bạn lên xe...</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Start Button */}
        <div className="pt-3 border-t-2 border-dashed border-[#0D0706] flex flex-col items-center gap-2">
          {isHost ? (
            <>
              <button
                type="button"
                disabled={!canStart}
                onClick={onStartGroupTrip}
                className="cursor-pointer w-full md:w-[340px] bg-[#70973F] hover:bg-[#5f8234] disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed text-white font-black text-sm py-4 px-6 rounded-xl border-2 border-[#0D0706] shadow-[4px_4px_0px_#0D0706] uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
              >
                🚀 NỔ MÁY XUẤT PHÁT ({members.length} NGƯỜI)
              </button>
              {!canStart && (
                <p className="text-xs font-extrabold text-[#CA4A6B]">
                  * Cần tối thiểu 2 người trên xe để bắt đầu chuyến đi nhóm.
                </p>
              )}
            </>
          ) : (
            <div className="w-full text-center bg-[#CECC93]/40 py-3.5 px-4 rounded-xl border-2 border-[#0D0706] font-black text-xs text-[#1D3412] uppercase">
              ⏳ Đang chờ trưởng đoàn ({groupRoom.host}) nổ máy xuất phát...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}