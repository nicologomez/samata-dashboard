"use client";

import { useState } from "react";
import Image from "next/image";

import type { DashboardTask } from "@/types/employer";

import { Button } from "@/components/ui/Button";
import { RoundedRectangleButton } from "@/components/ui/RoundedRectangleButton";
import { SectionHeader } from "@/components/ui/SectionHeader";

import styles from "./TaskList.module.css";

export function TaskList({ tasks }: { tasks: readonly DashboardTask[] }) {
  const [hiddenIds, setHiddenIds] = useState<readonly string[]>([]);

  const visible = tasks.filter((task) => !hiddenIds.includes(task.id));

  return (
    <section aria-labelledby="task-title" className={styles.list}>
      <SectionHeader id="task-title" icon="clipboard" title="Things to do" />

      {visible.length === 0 && (
        <div className={styles.emptyBox}>
          <div className={styles.emptyStack}>
            <Image
              src="/images/tasks-empty-leaf.png"
              alt=""
              width={50}
              height={50}
              aria-hidden="true"
            />
            <div className={styles.emptyCopy}>
              <p className={`${styles.emptyTitle} type-label-medium-medium`}>
                You&rsquo;re all set.
              </p>
              <p className={`${styles.emptyBody} type-paragraph-xsmall`}>
                We&rsquo;ll surface anything that needs your attention here.
              </p>
            </div>
          </div>
        </div>
      )}

      {visible.length > 0 && (
        <div className={styles.cards}>
          {visible.map((task) => (
            <article className={styles.task} key={task.id}>
              <small className={`${styles.age} type-label-medium-xsmall`}>
                {task.age}
              </small>

              <div className={styles.body}>
                <RoundedRectangleButton
                  icon="close"
                  size="sm"
                  state="transparent"
                  className={styles.dismiss}
                  onClick={() => setHiddenIds((ids) => [...ids, task.id])}
                  aria-label={`Dismiss ${task.title}`}
                />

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
