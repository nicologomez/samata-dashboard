"use client";

import { useState } from "react";

import type { DashboardTask } from "@/types/employer";

import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SectionHeader } from "@/components/ui/SectionHeader";

import styles from "./TaskList.module.css";

export function TaskList({ tasks }: { tasks: readonly DashboardTask[] }) {
  const [hiddenIds, setHiddenIds] = useState<readonly string[]>([]);

  const visible = tasks.filter((task) => !hiddenIds.includes(task.id));

  return (
    <section aria-labelledby="task-title" className={styles.list}>
      <SectionHeader id="task-title" icon="clipboard" title="Things to do" />

      {visible.length === 0 && (
        <p className="type-paragraph-small">All tasks dismissed.</p>
      )}

      {visible.length > 0 && (
        <div className={styles.cards}>
          {visible.map((task) => (
            <article className={styles.task} key={task.id}>
              <small className={`${styles.age} type-label-medium-xsmall`}>
                {task.age}
              </small>

              <div className={styles.body}>
                <button
                  type="button"
                  className={styles.dismiss}
                  onClick={() => setHiddenIds((ids) => [...ids, task.id])}
                  aria-label={`Dismiss ${task.title}`}
                >
                  <Icon name="close" size={14} />
                </button>

                <div className={styles.content}>
                  <div className={styles.description}>
                    <h3 className="type-heading-alt-medium-h7">
                      {task.title}
                    </h3>
                    <p className="type-paragraph-xsmall">{task.detail}</p>
                  </div>

                  <div className={styles.actions}>
                    <Button variant="secondary" size="xs" href={task.href}>
                      View
                    </Button>

                    <Button variant="primary" size="xs" href={task.href}>
                      {task.action === "remind" ? "Remind" : "Sync"}
                    </Button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
