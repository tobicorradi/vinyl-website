"use client";
// Local shadcn/ui Dialog composition with a responsive sheet surface.
import * as Primitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
export const Root = Primitive.Root;
export const Trigger = Primitive.Trigger;
export const Title = Primitive.Title;
export const Close = Primitive.Close;
export function Content({
  children,
  ...props
}: React.ComponentProps<typeof Primitive.Content>) {
  return (
    <Primitive.Portal>
      <Primitive.Overlay className="shade" />
      <Primitive.Content data-slot="dialog-content" {...props}>
        {children}
        <Primitive.Close aria-label="Cerrar">
          <X />
        </Primitive.Close>
      </Primitive.Content>
    </Primitive.Portal>
  );
}
