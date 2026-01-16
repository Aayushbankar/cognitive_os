// ============================================================================
// COGNITIVE OS — RESOURCES PAGE
// Resource management and file organization
// ============================================================================

'use client';

import * as React from 'react';
import { WorkspaceShell } from '@/components/workspace';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Search,
  FolderOpen,
  FileText,
  Link as LinkIcon,
  Video,
  Image,
  File,
  MoreHorizontal,
  ExternalLink,
  Trash2,
  Star,
  StarOff,
  Upload,
  Grid3X3,
  List,
} from 'lucide-react';
import { getRelativeTime } from '@/lib/utils';
import { useWorkspaceStore } from '@/lib/stores';

// ============================================================================
// RESOURCE TYPES
// ============================================================================

interface Resource {
  id: string;
  title: string;
  type: 'pdf' | 'link' | 'video' | 'image' | 'file';
  url?: string;
  size?: string;
  isFavorite: boolean;
  createdAt: string;
  tags: string[];
}

// Demo data
const demoResources: Resource[] = [
  {
    id: '1',
    title: 'Course Syllabus.pdf',
    type: 'pdf',
    size: '2.4 MB',
    isFavorite: true,
    createdAt: new Date().toISOString(),
    tags: ['course', 'important'],
  },
  {
    id: '2',
    title: 'Introduction to Algorithms',
    type: 'link',
    url: 'https://example.com/algorithms',
    isFavorite: false,
    createdAt: new Date().toISOString(),
    tags: ['algorithms', 'learning'],
  },
  {
    id: '3',
    title: 'Lecture Recording Week 1',
    type: 'video',
    size: '1.2 GB',
    isFavorite: false,
    createdAt: new Date().toISOString(),
    tags: ['lecture'],
  },
  {
    id: '4',
    title: 'Diagram - System Architecture.png',
    type: 'image',
    size: '450 KB',
    isFavorite: true,
    createdAt: new Date().toISOString(),
    tags: ['diagrams'],
  },
];

// ============================================================================
// RESOURCE CARD
// ============================================================================

interface ResourceCardProps {
  resource: Resource;
  view: 'grid' | 'list';
}

function ResourceCard({ resource, view }: ResourceCardProps) {
  const typeIcons: Record<string, React.ElementType> = {
    pdf: FileText,
    link: LinkIcon,
    video: Video,
    image: Image,
    file: File,
  };

  const typeColors: Record<string, string> = {
    pdf: '#ef4444',
    link: '#3b82f6',
    video: '#a855f7',
    image: '#22c55e',
    file: '#6b7280',
  };

  const Icon = typeIcons[resource.type]!;
  const color = typeColors[resource.type]!;

  if (view === 'list') {
    return (
      <div className="group flex items-center gap-4 p-3 rounded-lg border border-[rgb(var(--border))] bg-[rgb(var(--card))] hover:border-[rgb(var(--primary)/0.5)] transition-all">
        <div
          className="h-10 w-10 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${color}15` }}
        >
          <Icon className="h-5 w-5" style={{ color }} />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm truncate">{resource.title}</h3>
          <div className="flex items-center gap-2 mt-1">
            <Badge variant="outline" className="text-xs capitalize">
              {resource.type}
            </Badge>
            {resource.size && (
              <span className="text-xs text-[rgb(var(--muted-foreground))]">
                {resource.size}
              </span>
            )}
            <span className="text-xs text-[rgb(var(--muted-foreground))]">
              {getRelativeTime(resource.createdAt)}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="ghost" size="icon-sm">
            {resource.isFavorite ? (
              <Star className="h-4 w-4 fill-[rgb(var(--warning))] text-[rgb(var(--warning))]" />
            ) : (
              <StarOff className="h-4 w-4" />
            )}
          </Button>
          {resource.url && (
            <Button variant="ghost" size="icon-sm" asChild>
              <a href={resource.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4" />
              </a>
            </Button>
          )}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Open</DropdownMenuItem>
              <DropdownMenuItem>Download</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-[rgb(var(--destructive))]">
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    );
  }

  return (
    <Card className="group hover:border-[rgb(var(--primary)/0.5)] transition-all cursor-pointer">
      <CardContent className="p-4">
        <div
          className="h-24 rounded-lg flex items-center justify-center mb-3"
          style={{ backgroundColor: `${color}10` }}
        >
          <Icon className="h-12 w-12" style={{ color, opacity: 0.5 }} />
        </div>
        <h3 className="font-medium text-sm truncate">{resource.title}</h3>
        <div className="flex items-center gap-2 mt-2">
          <Badge variant="outline" className="text-xs capitalize">
            {resource.type}
          </Badge>
          {resource.size && (
            <span className="text-xs text-[rgb(var(--muted-foreground))]">
              {resource.size}
            </span>
          )}
        </div>
        {resource.isFavorite && (
          <Star className="absolute top-2 right-2 h-4 w-4 fill-[rgb(var(--warning))] text-[rgb(var(--warning))]" />
        )}
      </CardContent>
    </Card>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export default function ResourcesPage() {
  const { setBreadcrumbs } = useWorkspaceStore();
  const [view, setView] = React.useState<'grid' | 'list'>('grid');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [resources] = React.useState<Resource[]>(demoResources);

  React.useEffect(() => {
    setBreadcrumbs([
      { id: 'home', label: 'Home', href: '/', icon: 'home' },
      { id: 'resources', label: 'Resources', icon: 'folder' },
    ]);
  }, [setBreadcrumbs]);

  const filteredResources = resources.filter((r) =>
    r.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <WorkspaceShell>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-[rgb(var(--border))]">
          <div>
            <h1 className="text-xl font-bold">Resources</h1>
            <p className="text-sm text-[rgb(var(--muted-foreground))]">
              {resources.length} items
            </p>
          </div>
          <div className="flex items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[rgb(var(--muted-foreground))]" />
              <Input
                placeholder="Search resources..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-64"
              />
            </div>

            {/* View Toggle */}
            <div className="flex items-center border border-[rgb(var(--border))] rounded-md">
              <Button
                variant={view === 'grid' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() => setView('grid')}
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={view === 'list' ? 'secondary' : 'ghost'}
                size="icon-sm"
                onClick={() => setView('list')}
              >
                <List className="h-4 w-4" />
              </Button>
            </div>

            {/* Upload Button */}
            <Button>
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="all" className="flex-1 flex flex-col">
          <div className="border-b border-[rgb(var(--border))] px-4">
            <TabsList className="h-auto p-0 bg-transparent">
              <TabsTrigger
                value="all"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-[rgb(var(--primary))] data-[state=active]:bg-transparent"
              >
                All
              </TabsTrigger>
              <TabsTrigger
                value="pdfs"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-[rgb(var(--primary))] data-[state=active]:bg-transparent"
              >
                PDFs
              </TabsTrigger>
              <TabsTrigger
                value="links"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-[rgb(var(--primary))] data-[state=active]:bg-transparent"
              >
                Links
              </TabsTrigger>
              <TabsTrigger
                value="videos"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-[rgb(var(--primary))] data-[state=active]:bg-transparent"
              >
                Videos
              </TabsTrigger>
              <TabsTrigger
                value="favorites"
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-[rgb(var(--primary))] data-[state=active]:bg-transparent"
              >
                <Star className="h-3 w-3 mr-1" />
                Favorites
              </TabsTrigger>
            </TabsList>
          </div>

          <ScrollArea className="flex-1">
            <TabsContent value="all" className="p-4 m-0">
              {view === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {filteredResources.map((resource) => (
                    <ResourceCard key={resource.id} resource={resource} view={view} />
                  ))}
                </div>
              ) : (
                <div className="space-y-2 max-w-4xl">
                  {filteredResources.map((resource) => (
                    <ResourceCard key={resource.id} resource={resource} view={view} />
                  ))}
                </div>
              )}
              {filteredResources.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                  <FolderOpen className="h-16 w-16 text-[rgb(var(--muted-foreground))] mb-4 opacity-50" />
                  <h3 className="text-lg font-medium mb-2">No resources found</h3>
                  <p className="text-[rgb(var(--muted-foreground))] mb-4">
                    {searchQuery
                      ? 'Try adjusting your search'
                      : 'Upload your first resource to get started'}
                  </p>
                  <Button>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Resource
                  </Button>
                </div>
              )}
            </TabsContent>

            <TabsContent value="pdfs" className="p-4 m-0">
              {view === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {filteredResources
                    .filter((r) => r.type === 'pdf')
                    .map((resource) => (
                      <ResourceCard key={resource.id} resource={resource} view={view} />
                    ))}
                </div>
              ) : (
                <div className="space-y-2 max-w-4xl">
                  {filteredResources
                    .filter((r) => r.type === 'pdf')
                    .map((resource) => (
                      <ResourceCard key={resource.id} resource={resource} view={view} />
                    ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="links" className="p-4 m-0">
              {view === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {filteredResources
                    .filter((r) => r.type === 'link')
                    .map((resource) => (
                      <ResourceCard key={resource.id} resource={resource} view={view} />
                    ))}
                </div>
              ) : (
                <div className="space-y-2 max-w-4xl">
                  {filteredResources
                    .filter((r) => r.type === 'link')
                    .map((resource) => (
                      <ResourceCard key={resource.id} resource={resource} view={view} />
                    ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="videos" className="p-4 m-0">
              {view === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {filteredResources
                    .filter((r) => r.type === 'video')
                    .map((resource) => (
                      <ResourceCard key={resource.id} resource={resource} view={view} />
                    ))}
                </div>
              ) : (
                <div className="space-y-2 max-w-4xl">
                  {filteredResources
                    .filter((r) => r.type === 'video')
                    .map((resource) => (
                      <ResourceCard key={resource.id} resource={resource} view={view} />
                    ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="favorites" className="p-4 m-0">
              {view === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                  {filteredResources
                    .filter((r) => r.isFavorite)
                    .map((resource) => (
                      <ResourceCard key={resource.id} resource={resource} view={view} />
                    ))}
                </div>
              ) : (
                <div className="space-y-2 max-w-4xl">
                  {filteredResources
                    .filter((r) => r.isFavorite)
                    .map((resource) => (
                      <ResourceCard key={resource.id} resource={resource} view={view} />
                    ))}
                </div>
              )}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </div>
    </WorkspaceShell>
  );
}
