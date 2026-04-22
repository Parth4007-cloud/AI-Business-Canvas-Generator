import React from 'react';
import {
  Lightbulb,
  Users,
  Megaphone,
  HeartHandshake,
  DollarSign,
  Package,
  Wrench,
  Handshake,
  TrendingDown,
  LayoutDashboard,
  Plus,
  Trash2,
  Sparkles,
  Loader2,
  ArrowLeft,
  Home,
  FileText,
  Building2,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Share2,
} from 'lucide-react';

export const LightbulbIcon = Lightbulb;
export const UsersIcon = Users;
export const MegaphoneIcon = Megaphone;
export const HeartHandshakeIcon = HeartHandshake;
export const DollarSignIcon = DollarSign;
export const PackageIcon = Package;
export const WrenchIcon = Wrench;
export const HandshakeIcon = Handshake;
export const TrendingDownIcon = TrendingDown;
export const LayoutDashboardIcon = LayoutDashboard;
export const PlusIcon = Plus;
export const Trash2Icon = Trash2;
export const SparklesIcon = Sparkles;
export const Loader2Icon = Loader2;
export const ArrowLeftIcon = ArrowLeft;
export const HomeIcon = Home;
export const FileTextIcon = FileText;
export const Building2Icon = Building2;
export const SunIcon = Sun;
export const MoonIcon = Moon;
export const ChevronDownIcon = ChevronDown;
export const ChevronUpIcon = ChevronUp;
export const CopyIcon = Copy;
export const DownloadIcon = Download;
export const Share2Icon = Share2;

// Block type to icon mapping
export const getBlockIcon = (blockType: string) => {
  const iconMap: Record<string, React.ElementType> = {
    value_propositions: LightbulbIcon,
    customer_segments: UsersIcon,
    channels: MegaphoneIcon,
    customer_relationships: HeartHandshakeIcon,
    revenue_streams: DollarSignIcon,
    key_resources: PackageIcon,
    key_activities: WrenchIcon,
    key_partnerships: HandshakeIcon,
    cost_structure: TrendingDownIcon,
  };
  return iconMap[blockType] || FileTextIcon;
};

// Block colors
export const getBlockColor = (blockType: string) => {
  const colorMap: Record<string, string> = {
    value_propositions: 'from-amber-500 to-orange-500',
    customer_segments: 'from-blue-500 to-cyan-500',
    channels: 'from-purple-500 to-pink-500',
    customer_relationships: 'from-rose-500 to-red-500',
    revenue_streams: 'from-emerald-500 to-green-500',
    key_resources: 'from-indigo-500 to-blue-500',
    key_activities: 'from-violet-500 to-purple-500',
    key_partnerships: 'from-teal-500 to-cyan-500',
    cost_structure: 'from-slate-500 to-gray-500',
  };
  return colorMap[blockType] || 'from-slate-500 to-gray-500';
};
