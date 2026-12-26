/** A coloured circle with the user's first letter; the colour follows the name. */
import { Avatar } from '@mui/material';

const COLORS = ['#1565d8', '#f26522', '#0f9d76', '#8e44ad', '#c2185b', '#00838f'];

export default function UserAvatar({ username, size = 42 }) {
  const sum = [...username].reduce((total, char) => total + char.charCodeAt(0), 0);
  return (
    <Avatar sx={{ width: size, height: size, fontSize: size * 0.45, bgcolor: COLORS[sum % COLORS.length] }}>
      {username[0].toUpperCase()}
    </Avatar>
  );
}
