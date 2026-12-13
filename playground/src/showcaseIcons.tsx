import {
  FilterIcon as CoreFilterIcon,
  NoteIcon,
  SearchIcon as CoreSearchIcon,
  SettingsIcon as CoreSettingsIcon,
  TargetIcon as CoreTargetIcon,
  UploadIcon as CoreUploadIcon,
} from "studia-ui/icons";

export const FilterIcon = () => <CoreFilterIcon size={18} />;
export const UploadIcon = () => <CoreUploadIcon size={18} />;
export const SearchIcon = () => <CoreSearchIcon size={16} />;
export const SettingsIcon = () => <CoreSettingsIcon size={15} />;
export const TargetIcon = () => <CoreTargetIcon size={15} />;
export const FileIconFallback = () => <NoteIcon size={15} />;
