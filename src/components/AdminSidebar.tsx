
import { useState } from "react";

import {
  Box,
  Collapse,
  IconButton,
  Tooltip,
  Typography,
  Divider,
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import BusinessIcon from "@mui/icons-material/Business";
import PersonIcon from "@mui/icons-material/Person";
import AddLocationAltIcon from "@mui/icons-material/AddLocationAlt";
import ListAltIcon from "@mui/icons-material/ListAlt";
import ToggleOffIcon from "@mui/icons-material/ToggleOff";
import DashboardIcon from "@mui/icons-material/Dashboard";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import AgricultureIcon from "@mui/icons-material/Agriculture";
import GrassIcon from "@mui/icons-material/Grass";

interface MenuItem {
  label: string;
  icon: React.ReactNode;
  key: string;
}

interface MenuSection {
  section: string;
  items: MenuItem[];
}

interface AdminSidebarProps {
  setPage: (page: string) => void;
}

export default function AdminSidebar({
  setPage,
}: AdminSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);

  const [active, setActive] = useState("admin-dashboard");

  const [expandedSections, setExpandedSections] = useState<string[]>([
    "Overview",
    "Crop Summary",
  ]);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const adminMenu: MenuSection[] = [
    {
      section: "Overview",
      items: [
        {
          label: "Dashboard",
          icon: <DashboardIcon />,
          key: "admin-dashboard",
        },
      ],
    },
    {
      section: "Organization",
      items: [
        {
          label: "Create Organization",
          icon: <BusinessIcon />,
          key: "org-create",
        },
        {
          label: "Deactivate Organization",
          icon: <ToggleOffIcon />,
          key: "org-deactivate",
        },
      ],
    },
    {
      section: "User Management",
      items: [
        {
          label: "Create User",
          icon: <PersonIcon />,
          key: "user-create",
        },
        {
          label: "Deactivate User",
          icon: <ToggleOffIcon />,
          key: "user-deactivate",
        },
      ],
    },
    {
      section: "Region Management",
      items: [
        {
          label: "Create Region",
          icon: <AddLocationAltIcon />,
          key: "region-create",
        },
        {
          label: "Create Field",
          icon: <AddLocationAltIcon />,
          key: "field-create",
        },
        {
          label: "View Regions",
          icon: <ListAltIcon />,
          key: "region-management",
        },
        {
          label: "Upload Crop Details",
          icon: <ListAltIcon />,
          key: "region-upload-crop-details",
        },
        {
          label: "Disable Monitoring",
          icon: <ToggleOffIcon />,
          key: "region-disable-monitoring",
        },
      ],
    },
    {
      section: "File Management",
      items: [
        {
          label: "Crop Files",
          icon: <FolderOutlinedIcon />,
          key: "crop-files",
        },
        {
          label: "Soil Files",
          icon: <FolderOutlinedIcon />,
          key: "soil-files",
        },
      ],
    },
    {
      section: "Crop Summary",
      items: [
        {
          label: "Dashboard",
          icon: <DashboardIcon />,
          key: "crop-summary-dashboard",
        },
        {
          label: "Crop Health",
          icon: <AgricultureIcon />,
          key: "crop-summary-crop-health",
        },
        {
          label: "Soil Health",
          icon: <GrassIcon />,
          key: "crop-summary-soil-health",
        },
      ],
    },
  ];

  const toggleSection = (sectionName: string) => {
    setExpandedSections((current) =>
      current.includes(sectionName)
        ? current.filter((name) => name !== sectionName)
        : [...current, sectionName]
    );
  };

  const handleNavigate = (key: string, sectionName: string) => {
    setActive(key);

    setExpandedSections((current) =>
      current.includes(sectionName)
        ? current
        : [...current, sectionName]
    );

    setPage(key);
  };

  return (
    <Box
      width={collapsed ? 70 : 240}
      bgcolor="#1B4332"
      color="white"
      minHeight="100vh"
      display="flex"
      flexDirection="column"
      justifyContent="space-between"
      sx={{
        transition: "all 0.3s ease",
        boxShadow: "2px 0px 8px rgba(0,0,0,0.2)",
        flexShrink: 0,
      }}
    >
      <Box p={1}>
        <IconButton
          onClick={() => setCollapsed((value) => !value)}
          sx={{ color: "white", mb: 2 }}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <MenuIcon />
        </IconButton>

        {!collapsed && (
          <Box textAlign="center" mb={2}>
            <img
              src="/logo.png"
              alt="Tensor AgriTech"
              style={{ width: "140px" }}
            />
          </Box>
        )}

        {!collapsed && (
          <Typography
            textAlign="center"
            mb={2}
            sx={{ opacity: 0.85, fontSize: 14 }}
          >
            👤 {user?.username || "Admin"}
          </Typography>
        )}

        {adminMenu.map((section) => {
          const isExpanded = expandedSections.includes(section.section);

          const sectionHasActiveItem = section.items.some(
            (item) => item.key === active
          );

          return (
            <Box key={section.section} mb={0.75}>
              <Tooltip
                title={collapsed ? section.section : ""}
                placement="right"
              >
                <Box
                  onClick={() => {
                    if (collapsed) {
                      setCollapsed(false);

                      setExpandedSections((current) =>
                        current.includes(section.section)
                          ? current
                          : [...current, section.section]
                      );
                    } else {
                      toggleSection(section.section);
                    }
                  }}
                  role="button"
                  aria-expanded={isExpanded}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: collapsed
                      ? "center"
                      : "space-between",
                    minHeight: 40,
                    px: collapsed ? 1 : 1.25,
                    borderRadius: 1.5,
                    cursor: "pointer",
                    color: sectionHasActiveItem
                      ? "#FFFFFF"
                      : "rgba(255,255,255,0.82)",
                    bgcolor: sectionHasActiveItem
                      ? "rgba(64,145,108,0.22)"
                      : "transparent",
                    "&:hover": {
                      bgcolor: "rgba(255,255,255,0.09)",
                    },
                  }}
                >
                  {!collapsed && (
                    <Typography
                      variant="caption"
                      fontWeight={700}
                      sx={{ letterSpacing: 0.25 }}
                    >
                      {section.section}
                    </Typography>
                  )}

                  {!collapsed &&
                    (isExpanded ? (
                      <ExpandMoreIcon fontSize="small" />
                    ) : (
                      <ChevronRightIcon fontSize="small" />
                    ))}
                </Box>
              </Tooltip>

              <Collapse
                in={!collapsed && isExpanded}
                timeout="auto"
                unmountOnExit
              >
                <Box
                  display="flex"
                  flexDirection="column"
                  gap={0.35}
                  sx={{ pt: 0.4, pb: 0.8 }}
                >
                  {section.items.map((item) => (
                    <Tooltip
                      key={item.key}
                      title={collapsed ? item.label : ""}
                      placement="right"
                    >
                      <Box
                        onClick={() =>
                          handleNavigate(item.key, section.section)
                        }
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          cursor: "pointer",
                          px: collapsed ? 1 : 2,
                          py: 1.15,
                          borderRadius: 2,
                          backgroundColor:
                            active === item.key
                              ? "#40916C"
                              : "transparent",
                          "&:hover": {
                            backgroundColor: "#2D6A4F",
                          },
                        }}
                      >
                        <Box
                          display="flex"
                          justifyContent="center"
                          alignItems="center"
                          width={28}
                          flexShrink={0}
                        >
                          {item.icon}
                        </Box>

                        {!collapsed && (
                          <Typography sx={{ ml: 1.5, fontSize: "13.5px" }}>
                            {item.label}
                          </Typography>
                        )}
                      </Box>
                    </Tooltip>
                  ))}
                </Box>
              </Collapse>

              <Divider
                sx={{
                  mt: 0.5,
                  borderColor: "rgba(255,255,255,0.14)",
                }}
              />
            </Box>
          );
        })}
      </Box>

      {!collapsed && (
        <Typography
          textAlign="center"
          variant="caption"
          sx={{ mb: 2, opacity: 0.7 }}
        >
          © 2026 Tensor AgriTech Pvt. Ltd.
        </Typography>
      )}
    </Box>
  );
}
