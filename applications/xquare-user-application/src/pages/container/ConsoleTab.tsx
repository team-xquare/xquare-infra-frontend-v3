import styled from "@emotion/styled";
import { useEffect, useRef, useState } from "react";
import { toPercent } from "./format";
import StatusDot from "./StatusDot";
import type { PveContainer } from "./types";

export default function ConsoleTab({ container }: { container: PveContainer }) {
  const panel = useRef<HTMLDivElement>(null);
  const [cleared, setCleared] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const running = container.status === "running";
  const isDesignContainer = container.id === 101;
  const rootDisk = container.disks.find((disk) => disk.kind === "root");
  const { rootDiskTotalGiB, rootDiskUsedGiB } = container.network;
  const filesystem = isDesignContainer
    ? "/dev/mapper/pve-vm--101"
    : (rootDisk?.id ?? "-");
  const filesystemWidth = Math.max(23, filesystem.length);
  const availableGiB = Math.max(rootDiskTotalGiB - rootDiskUsedGiB, 0);
  const diskSummary = [
    `${"Filesystem".padEnd(filesystemWidth)}   Size   Used  Avail  Use%  Mounted on`,
    [
      filesystem.padEnd(filesystemWidth),
      `${rootDiskTotalGiB}G`.padStart(5),
      `${rootDiskUsedGiB}G`.padStart(6),
      `${Number(availableGiB.toFixed(2))}G`.padStart(6),
      `${toPercent(rootDiskUsedGiB, rootDiskTotalGiB)}%`.padStart(5),
      ` ${rootDisk?.mountPath ?? "/"}`,
    ].join(" "),
  ].join("\n");
  const os = isDesignContainer ? "Ubuntu 22.04.4 LTS" : container.os;
  const prompt = "root@" + container.name + ":~#";

  useEffect(() => {
    if (!expanded) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setExpanded(false);
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [expanded]);

  async function toggleFullscreen() {
    if (expanded) {
      setExpanded(false);
      return;
    }
    if (!panel.current) return;
    try {
      if (document.fullscreenElement === panel.current) {
        await document.exitFullscreen();
      } else {
        await panel.current.requestFullscreen();
      }
    } catch {
      setExpanded(true);
    }
  }

  return (
    <Section>
      <Row>
        <div>
          <h2>{container.name}</h2>
          <p>
            CT {container.id} · {container.node} · {container.os}
            {running && <> · 가동 {container.uptime}</>}
          </p>
        </div>
        <Status data-running={running}>
          <StatusDot status={container.status} />
          {container.status}
        </Status>
      </Row>
      <Row>
        <h3>Console</h3>
        <Connection title="PVE 콘솔 목업 상태">
          <StatusDot status={container.status} />
          <span>{running ? "연결됨" : "중지됨"}</span>
          {running && <>root · tty1</>}
        </Connection>
      </Row>
      <Panel ref={panel} data-expanded={expanded}>
        <Toolbar>
          <div>
            <strong>
              CT {container.id} / {container.name}
            </strong>
            <p>{container.node} · LXC Console</p>
          </div>
          <Actions>
            <button
              type="button"
              disabled={!running || cleared}
              onClick={() => setCleared(true)}
            >
              화면 지우기
            </button>
            <button
              type="button"
              disabled={!running}
              onClick={() => setCleared(false)}
              title="콘솔 미리보기 재연결"
            >
              재연결
            </button>
            <button type="button" onClick={() => void toggleFullscreen()}>
              전체 화면
            </button>
          </Actions>
        </Toolbar>
        <Terminal tabIndex={0} aria-label="콘솔 출력 미리보기">
          {running ? (
            <>
              {!cleared && (
                <>
                  <Muted>
                    {os} {container.name} tty1
                  </Muted>
                  {"\n\n"}
                  {container.name} login: root{"\n"}
                  Password:{"\n"}
                  {isDesignContainer && (
                    <>
                      <Muted>
                        Last login: Thu Nov 5 13:42:08 KST 2026 on tty1
                      </Muted>
                      {"\n"}
                      Welcome to Ubuntu 22.04.4 LTS (GNU/Linux 6.8.12-4-pve
                      x86_64){"\n\n"}
                      <Muted>
                        {[
                          " * Documentation:  https://help.ubuntu.com",
                          " * Management:     https://landscape.canonical.com",
                          " * Support:        https://ubuntu.com/pro",
                        ].join("\n")}
                      </Muted>
                      {"\n\n"}
                    </>
                  )}
                  <span>{prompt} uptime</span>
                  {"\n"}
                  {isDesignContainer
                    ? " 14:00:12 up 12 days, 4:02,  1 user,  load average: 0.24, 0.18, 0.16"
                    : container.uptime}
                  {"\n\n"}
                  <span>{prompt} free -m</span>
                  {"\n"}
                  {isDesignContainer
                    ? [
                        "              total        used        free      shared  buff/cache   available",
                        "Mem:           2048         700         934          12         414        1218",
                        "Swap:           512          32         480",
                      ].join("\n")
                    : [
                        "              total        used        free",
                        `Mem:    ${String(container.memoryMiB).padStart(11)} ${String(container.usage.memoryUsedMiB).padStart(11)} ${String(container.memoryMiB - container.usage.memoryUsedMiB).padStart(11)}`,
                        `Swap:   ${String(container.swapMiB).padStart(11)} ${String(container.usage.swapUsedMiB).padStart(11)} ${String(container.swapMiB - container.usage.swapUsedMiB).padStart(11)}`,
                      ].join("\n")}
                  {"\n\n"}
                  <span>{prompt} df -h /</span>
                  {"\n"}
                  {diskSummary}
                  {"\n\n"}
                </>
              )}
              <span>{prompt}</span> <b aria-hidden="true" />
            </>
          ) : (
            "컨테이너가 중지되었습니다."
          )}
        </Terminal>
        <Footer>
          <span>
            {running ? "CONNECTED" : "STOPPED"} · CT {container.id}
            {running && " · tty1"}
          </span>
          <span>UTF-8 · 120 × 28</span>
        </Footer>
      </Panel>
      <Help>출력 전용 콘솔 미리보기입니다. 명령어를 입력할 수 없습니다.</Help>
    </Section>
  );
}

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 10px;

  h2,
  h3,
  p {
    margin: 0;
  }
  h2 {
    font-size: 20px;
    line-height: 1.2;
    margin-bottom: 4px;
    overflow-wrap: anywhere;
  }
  h3 {
    font-size: 16px;
  }
  p {
    color: #666;
    font-size: 12px;
  }
`;

const Row = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
`;

const Connection = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  color: #777;
  font-size: 11px;

  span {
    color: #222;
  }
`;

const Help = styled.p`
  color: #777;
  font-size: 12px;
`;

const Muted = styled.em`
  color: #9d8ba8;
  font-style: normal;
`;

const Status = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border-radius: 20px;
  padding: 4px 12px;
  background: #eee;
  font-size: 12px;

  &[data-running="true"] {
    background: #d5ffd4;
  }
`;

const Panel = styled.div`
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #ded9e4;
  border-radius: 8px;
  background: white;

  &[data-expanded="true"] {
    position: fixed;
    inset: 0;
    z-index: 1000;
    border: 0;
    border-radius: 0;
  }
`;

const Toolbar = styled(Row)`
  flex-wrap: wrap;
  min-height: 64px;
  padding: 10px 18px;
  font-size: 14px;
  overflow-wrap: anywhere;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;

  button {
    border: 1px solid #d8d3dc;
    border-radius: 8px;
    background: white;
    color: #493e51;
    min-height: 40px;
    padding: 8px 18px;
    font-size: 16px;
    cursor: pointer;
  }

  button:nth-of-type(2) {
    background: #f0defe;
    border-color: #a970ed;
    color: #6923af;
  }

  button:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const Terminal = styled.pre`
  flex: 1;
  min-height: 634px;
  margin: 0;
  padding: 24px;
  overflow: auto;
  background: #0d0416;
  color: #ddd0e8;
  font:
    13px/1.75 ui-monospace,
    SFMono-Regular,
    Consolas,
    monospace;

  :fullscreen &,
  [data-expanded="true"] & {
    min-height: 0;
  }
  span,
  em {
    font: inherit;
  }
  span {
    color: #a9e5ac;
  }
  b {
    display: inline-block;
    width: 0.6em;
    height: 1em;
    vertical-align: text-bottom;
    background: #ba85ff;
  }
`;

const Footer = styled(Row)`
  padding: 10px 16px;
  border-top: 1px solid #382544;
  background: #0d0416;
  color: #c1accf;
  font:
    11px ui-monospace,
    SFMono-Regular,
    Consolas,
    monospace;

  span {
    font: inherit;
  }
`;
