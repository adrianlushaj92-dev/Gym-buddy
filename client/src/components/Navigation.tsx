import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ArrowLeft, Menu, Home, Plus, Receipt, BarChart3, User } from "lucide-react";

interface NavigationProps {
  showBackButton?: boolean;
  title?: string;
}

export function Navigation({ showBackButton = false, title }: NavigationProps) {
  const [location] = useLocation();
  
  const getBackPath = () => {
    if (location.includes('/add-transaction') || location.includes('/edit-transaction')) {
      return '/transactions';
    }
    if (location.includes('/transactions') || location.includes('/reports') || location.includes('/profile')) {
      return '/';
    }
    return '/';
  };

  const menuItems = [
    { href: "/", label: "Dashboard", icon: Home },
    { href: "/transactions", label: "Transactions", icon: Receipt },
    { href: "/add-transaction", label: "Add Transaction", icon: Plus },
    { href: "/reports", label: "Reports", icon: BarChart3 },
    { href: "/profile", label: "Profile", icon: User },
  ];

  return (
    <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700">
      <div className="flex items-center space-x-4">
        {showBackButton && (
          <Link href={getBackPath()}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
        )}
        {title && (
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white">
            {title}
          </h1>
        )}
      </div>
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Menu className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          {menuItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <DropdownMenuItem className="cursor-pointer">
                <item.icon className="w-4 h-4 mr-2" />
                {item.label}
              </DropdownMenuItem>
            </Link>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}