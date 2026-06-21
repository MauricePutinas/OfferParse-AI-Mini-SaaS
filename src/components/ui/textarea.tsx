import * as React from 'react';
import { cn } from '@/lib/utils';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn('input-base min-h-[120px] resize-y leading-relaxed', className)}
      {...props}
    />
  );
});
Textarea.displayName = 'Textarea';
