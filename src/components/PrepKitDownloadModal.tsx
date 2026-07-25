import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import LeadForm from "./LeadForm";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PrepKitDownloadModal = ({ open, onOpenChange }: Props) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md sm:max-w-lg p-0 border-0 bg-transparent shadow-none max-h-[90vh] overflow-y-auto">
        <DialogTitle className="sr-only">Get the SST N-SAT Preparation Kit</DialogTitle>
        <LeadForm />
      </DialogContent>
    </Dialog>
  );
};

export default PrepKitDownloadModal;