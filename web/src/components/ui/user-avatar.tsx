import { getInitials } from '@/lib/format'

type UserAvatarProps = {
  name: string
  size?: 'sm' | 'md'
}

const sizes = {
  sm: 'size-6 text-[10px]',
  md: 'size-9 text-[13px]',
}

// Círculo con las iniciales del usuario //
export function UserAvatar({ name, size = 'sm' }: Readonly<UserAvatarProps>) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-active font-semibold text-active-fg ${sizes[size]}`}
    >
      {getInitials(name)}
    </span>
  )
}
