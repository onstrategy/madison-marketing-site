import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@madison/ui/tabs";
import { HubSpotGuide } from "./hubspot-guide";

/**
 * Splits a newsletter page in two: the page's own tool, and the HubSpot steps.
 * The tool stays mounted while the steps are open, so coming back to it finds
 * the preview and any open sections as they were left.
 */
export function NewsletterTabs({
  toolLabel,
  subject,
  copyButton,
  children,
}: {
  toolLabel: string;
  subject: string;
  copyButton: ReactNode;
  children: ReactNode;
}) {
  return (
    <Tabs defaultValue="tool">
      <TabsList className="h-auto text-secondary">
        <TabsTrigger value="tool" className="px-4 py-2">
          {toolLabel}
        </TabsTrigger>
        <TabsTrigger value="hubspot" className="px-4 py-2">
          Send it from HubSpot
        </TabsTrigger>
      </TabsList>
      <TabsContent value="tool" forceMount className="mt-8 data-[state=inactive]:hidden">
        {children}
      </TabsContent>
      <TabsContent value="hubspot" className="mt-8">
        <HubSpotGuide subject={subject} copyButton={copyButton} />
      </TabsContent>
    </Tabs>
  );
}
