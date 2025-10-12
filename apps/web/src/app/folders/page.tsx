"use client";

import { useFolders } from "@/hooks/use-feeds";
import { Card, EmptyState, Icon, Toolbar } from "@feedo/ui";
import Link from "next/link";

export default function FoldersPage() {
  const folders = useFolders();

  return (
    <div className="flex h-screen flex-col">
      <Toolbar className="justify-between">
        <div className="flex items-center gap-2">
          <Link href="/home">
            <Icon name="ArrowLeft" size={20} />
          </Link>
          <h1 className="text-lg font-semibold">Folders</h1>
        </div>
        <Link href="/folders/new">
          <Icon name="Plus" size={20} />
        </Link>
      </Toolbar>

      <div className="flex-1 overflow-auto p-4">
        {!folders || folders.length === 0 ? (
          <EmptyState
            icon={<Icon name="Folder" size={48} />}
            title="No folders"
            description="Create folders to organize your feeds"
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {folders.map((folder) => (
              <Link key={folder.id} href={`/folders/${folder.id}`}>
                <Card className="p-4 hover:bg-accent transition-colors cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div
                      className="h-10 w-10 rounded-lg"
                      style={{ backgroundColor: folder.color || "#3b82f6" }}
                    />
                    <div>
                      <h3 className="font-medium">{folder.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Position {folder.position + 1}
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
