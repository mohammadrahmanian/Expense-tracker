import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme();

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      position="bottom-right"
      closeButton={true}
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground!",
          actionButton:
            "group-[.toast]:bg-primary! group-[.toast]:text-primary-foreground!",
          cancelButton:
            "group-[.toast]:bg-muted! group-[.toast]:text-muted-foreground!",
          info: "bg-background! border-border! text-foreground!",
          success:
            "bg-success-50! border-success-300! text-success-700! dark:bg-success-700/20! dark:border-success-700! dark:text-success-100!",
          error:
            "bg-danger-50! border-danger-300! text-danger-700! dark:bg-danger-700/20! dark:border-danger-700! dark:text-danger-100!",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
